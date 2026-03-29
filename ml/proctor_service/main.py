"""
Proctor Service - YOLOv8n phone detection + MediaPipe head pose
Port 8002 - CPU optimized (YOLOv8 nano + MediaPipe)
Kiosk streams frames during exam → violations sent to backend → faculty dashboard
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import base64
import cv2
import math

app = FastAPI(title="EagleEye Proctor Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Lazy load heavy models ───────────────────────────────────────
_yolo = None
_mp_face_mesh = None
_mp_drawing = None

def get_yolo():
    global _yolo
    if _yolo is None:
        from ultralytics import YOLO
        _yolo = YOLO("yolov8n.pt")  # Auto-downloads on first run (~6MB)
        print("[Proctor] YOLOv8n loaded")
    return _yolo

def get_mediapipe():
    global _mp_face_mesh, _mp_drawing
    if _mp_face_mesh is None:
        import mediapipe as mp
        _mp_face_mesh = mp.solutions.face_mesh.FaceMesh(
            static_image_mode=True,
            max_num_faces=10,        # Detect multiple faces in exam hall
            min_detection_confidence=0.5,
            refine_landmarks=True
        )
        _mp_drawing = mp.solutions.drawing_utils
        print("[Proctor] MediaPipe FaceMesh loaded")
    return _mp_face_mesh


# ── YOLO class IDs relevant to proctoring ──────────────────────
YOLO_CLASSES = {
    0:  "person",
    67: "cell phone",
    73: "book",
    63: "laptop",
    76: "scissors",  # chit/paper proxy
}

VIOLATION_MAP = {
    "cell phone": ("phone_detected",    "high"),
    "laptop":     ("laptop_detected",   "high"),
    "book":       ("book_detected",     "medium"),
    "person":     ("multiple_persons",  "high"),   # handled separately
}


# ── Head Pose via MediaPipe ─────────────────────────────────────
def estimate_head_pose(landmarks, frame_w: int, frame_h: int) -> dict:
    """
    Estimate head pose using key facial landmarks.
    Returns yaw/pitch/roll angles and gaze direction.
    """
    # Key landmark indices for 3D pose estimation
    nose_tip    = landmarks[4]
    chin        = landmarks[152]
    left_eye    = landmarks[33]
    right_eye   = landmarks[263]
    left_mouth  = landmarks[61]
    right_mouth = landmarks[291]

    def lm(p): return (int(p.x * frame_w), int(p.y * frame_h))

    nose_2d    = lm(nose_tip)
    left_eye_2d  = lm(left_eye)
    right_eye_2d = lm(right_eye)

    # Estimate yaw from eye symmetry
    eye_dx = right_eye_2d[0] - left_eye_2d[0]
    eye_dy = right_eye_2d[1] - left_eye_2d[1]
    yaw    = math.degrees(math.atan2(eye_dy, eye_dx))

    # Estimate pitch from nose position relative to face center
    face_center_y = (lm(left_eye)[1] + lm(right_eye)[1]) // 2
    pitch = (nose_2d[1] - face_center_y) / frame_h * 90

    looking_away = abs(yaw) > 20 or abs(pitch) > 15

    return {
        "yaw": round(yaw, 2),
        "pitch": round(pitch, 2),
        "looking_away": looking_away
    }


# ── Models ───────────────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    image: str            # Base64 frame from Kiosk
    sessionId: str
    studentId: Optional[str] = None
    cameraIndex: int = 0  # Which camera sent this frame

class Violation(BaseModel):
    type: str
    severity: str         # "high" | "medium" | "low"
    confidence: float
    bbox: Optional[List[float]] = None
    description: str

class AnalyzeResponse(BaseModel):
    violations: List[Violation]
    faceCount: int
    headPose: Optional[dict] = None
    frameProcessed: bool

class CameraInfo(BaseModel):
    index: int
    name: str
    available: bool


# ── Endpoints ────────────────────────────────────────────────────

@app.get("/cameras", response_model=List[CameraInfo])
async def list_cameras():
    """List all available cameras including Iriun Webcam."""
    cameras = []
    for i in range(5):
        cap = cv2.VideoCapture(i)
        if cap.isOpened():
            ret, _ = cap.read()
            cameras.append(CameraInfo(
                index=i,
                name=f"Camera {i}" + (" (Primary Webcam)" if i == 0 else " (Iriun/External)"),
                available=ret
            ))
            cap.release()
    return cameras


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_frame(request: AnalyzeRequest):
    """
    Analyze a single frame for exam violations.
    Called by Kiosk every ~2 seconds during exam.
    Detects: phone, multiple persons, looking away, no face.
    """
    try:
        # Decode base64 frame
        b64 = request.image
        if "," in b64:
            b64 = b64.split(",")[1]
        img_bytes = base64.b64decode(b64)
        nparr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if frame is None:
            raise ValueError("Could not decode frame")

        frame_h, frame_w = frame.shape[:2]
        violations: List[Violation] = []

        # ── 1. YOLO Object Detection ──────────────────────────
        yolo = get_yolo()
        results = yolo(frame, verbose=False, conf=0.45)
        detections = results[0].boxes

        person_count = 0
        for box in detections:
            cls_id = int(box.cls[0])
            conf   = float(box.conf[0])
            xyxy   = box.xyxy[0].tolist()

            if cls_id not in YOLO_CLASSES:
                continue

            label = YOLO_CLASSES[cls_id]

            if label == "person":
                person_count += 1
                continue  # Handle after loop

            if label in VIOLATION_MAP:
                vtype, severity = VIOLATION_MAP[label]
                violations.append(Violation(
                    type=vtype,
                    severity=severity,
                    confidence=round(conf, 3),
                    bbox=xyxy,
                    description=f"{label.title()} detected with {conf*100:.1f}% confidence"
                ))

        # Multiple persons in frame
        if person_count > 1:
            violations.append(Violation(
                type="multiple_persons",
                severity="high",
                confidence=0.95,
                bbox=None,
                description=f"{person_count} persons detected in frame"
            ))

        # ── 2. MediaPipe Face Analysis ────────────────────────
        face_mesh = get_mediapipe()
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_result = face_mesh.process(rgb_frame)

        face_count = 0
        head_pose  = None

        if mp_result.multi_face_landmarks:
            face_count = len(mp_result.multi_face_landmarks)

            # Analyze first face for head pose
            landmarks = mp_result.multi_face_landmarks[0].landmark
            head_pose = estimate_head_pose(landmarks, frame_w, frame_h)

            if head_pose["looking_away"]:
                violations.append(Violation(
                    type="looking_away",
                    severity="medium",
                    confidence=0.85,
                    bbox=None,
                    description=f"Head turned away (yaw={head_pose['yaw']:.1f}°, pitch={head_pose['pitch']:.1f}°)"
                ))

            # Multiple faces
            if face_count > 1:
                violations.append(Violation(
                    type="multiple_faces",
                    severity="high",
                    confidence=0.95,
                    bbox=None,
                    description=f"{face_count} faces detected — possible impersonation"
                ))
        else:
            # No face detected
            violations.append(Violation(
                type="no_face_detected",
                severity="medium",
                confidence=0.90,
                bbox=None,
                description="No face detected — student may have left seat"
            ))

        print(f"[Proctor] Session={request.sessionId} faces={face_count} violations={len(violations)}")

        return AnalyzeResponse(
            violations=violations,
            faceCount=face_count,
            headPose=head_pose,
            frameProcessed=True
        )

    except Exception as e:
        print(f"[Proctor] Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "proctor",
        "models": "yolov8n + mediapipe"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002, reload=True)
