FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    libglib2.0-0 libsm6 libxrender1 libxext6 libgomp1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY ml/proctor_service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY ml/proctor_service .

# Download YOLO model on build
RUN python -c "from ultralytics import YOLO; YOLO('yolov8n## Step 14: ML Services Batch 2 (Proctor + Analytics)

### 14.1 Proctor Service (`ml/proctor_service/`)

**Create** `ml/proctor_service/requirements.txt`:

