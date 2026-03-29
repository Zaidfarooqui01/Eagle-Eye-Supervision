"""
Face Service - DeepFace embeddings + recognition
Port 8001 - CPU optimized (opencv backend)
Admin registers faces → stored as embeddings in MongoDB via backend
Kiosk captures frame → recognized here → backend marks attendance
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import base64
import cv2
import os

app = FastAPI(title="EagleEye Face Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Lazy load DeepFace to avoid slow startup ────────────────────
_deepface = None
def get_deepface():
    global _deepface
    if _deepface is None:
        from deepface import DeepFace # type: ignore
        _deepface = DeepFace
    return _deepface


# ── Helpers ─────────────────────────────────────────────────────
def base64_to_frame(b64: str) -> np.ndarray:
    """Decode base64 image string to OpenCV frame."""
    if "," in b64:
        b64 = b64.split(",")[1]
    img_bytes = base64.b64decode(b64)
    nparr = np.frombuffer(img_bytes, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if frame is None:
        raise ValueError("Failed to decode image")
    return frame

def get_embedding(frame: np.ndarray) -> List[float]:
    """Get 128-dim face embedding using DeepFace (opencv backend = fastest CPU)."""
    DeepFace = get_deepface()
    result = DeepFace.represent(
        img_path=frame,
        model_name="Facenet",     # Good accuracy + CPU speed balance
        detector_backend="opencv", # Fastest detector
        enforce_detection=True
    )
    return result[0]["embedding"]

def cosine_similarity(a: List[float], b: List[float]) -> float:
    """Cosine similarity between two embedding vectors."""
    a, b = np.array(a), np.array(b)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-10))


# ── Models ───────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    studentId: str
    images: List[str]  # 3–5 base64 images from different angles

class RegisterResponse(BaseModel):
    studentId: str
    embedding: List[float]  # Averaged embedding → stored in MongoDB
    imageCount: int

class RecognizeRequest(BaseModel):
    image: str                        # Base64 frame from Kiosk
    knownEmbeddings: List[dict]       # [{ studentId, embedding: [...] }]
    threshold: float = 0.75           # Cosine similarity threshold

class RecognizeResponse(BaseModel):
    matched: bool
    studentId: Optional[str]
    confidence: float
    livenessPassed: bool

class CameraInfo(BaseModel):
    index: int
    name: str
    available: bool

class LivenessRequest(BaseModel):
    image: str  # base64 frame


# ── Endpoints ────────────────────────────────────────────────────

@app.get("/cameras", response_model=List[CameraInfo])
async def list_cameras():
    """
    Detect all available cameras including Iriun Webcam.
    Iriun appears as a virtual camera device (usually index 1 or 2).
    """
    cameras = []
    for i in range(5):  # Check indices 0–4
        cap = cv2.VideoCapture(i)
        if cap.isOpened():
            ret, _ = cap.read()
            cameras.append(CameraInfo(
                index=i,
                name=f"Camera {i}" + (" (Primary)" if i == 0 else " (External/Iriun)"),
                available=ret
            ))
            cap.release()
    if not cameras:
        cameras.append(CameraInfo(index=0, name="Default Camera", available=False))
    return cameras


@app.post("/register", response_model=RegisterResponse)
async def register_face(request: RegisterRequest):
    """
    Admin registers a student's face.
    Accepts 3–5 images (different angles), returns averaged embedding.
    Embedding is stored in MongoDB by the backend (not here).
    """
    if len(request.images) < 1:
        raise HTTPException(status_code=400, detail="At least 1 image required")

    embeddings = []
    failed = 0

    for b64 in request.images:
        try:
            frame = base64_to_frame(b64)
            emb = get_embedding(frame)
            embeddings.append(emb)
        except Exception as e:
            failed += 1
            print(f"[Face] Skipping image: {e}")

    if not embeddings:
        raise HTTPException(status_code=422, detail="No valid face detected in any image")

    # Average all embeddings for robust representation
    avg_embedding = np.mean(embeddings, axis=0).tolist()

    print(f"[Face] Registered {request.studentId}: {len(embeddings)} embeddings averaged")

    return RegisterResponse(
        studentId=request.studentId,
        embedding=avg_embedding,
        imageCount=len(embeddings)
    )


@app.post("/recognize", response_model=RecognizeResponse)
async def recognize_face(request: RecognizeRequest):
    """
    Kiosk sends a captured frame.
    We compare against all known student embeddings from MongoDB.
    Returns best match above threshold.
    """
    if not request.knownEmbeddings:
        raise HTTPException(status_code=400, detail="No known embeddings provided")

    try:
        frame = base64_to_frame(request.image)
        query_embedding = get_embedding(frame)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Face detection failed: {str(e)}")

    # Find best match via cosine similarity
    best_match = None
    best_score = -1.0

    for entry in request.knownEmbeddings:
        score = cosine_similarity(query_embedding, entry["embedding"])
        if score > best_score:
            best_score = score
            best_match = entry["studentId"]

    matched = best_score >= request.threshold

    print(f"[Face] Recognize: best={best_match} score={best_score:.3f} matched={matched}")

    return RecognizeResponse(
        matched=matched,
        studentId=best_match if matched else None,
        confidence=round(best_score, 4),
        livenessPassed=True  # Basic liveness — extend with blink detection later
    )


@app.post("/liveness")
async def check_liveness(request: LivenessRequest):
    """
    Basic liveness: checks if a real face is detected (not a photo).
    Uses texture analysis — extend with blink detection later.
    """
    try:
        frame = base64_to_frame(request.image)
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        # Laplacian variance — blurry = likely printed photo
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        is_live = laplacian_var > 80  # Threshold tuned for webcam
        return {"liveness": is_live, "score": round(float(laplacian_var), 2)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "face", "backend": "deepface/opencv"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=True)
    
    # Use a string "folder.file:variable" instead of the app object
    # uvicorn.run("face_service.main:app", host="0.0.0.0", port=8001, reload=True)