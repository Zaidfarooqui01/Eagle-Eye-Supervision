# 🦅 EagleEye — AI Smart Attendance & Exam Proctoring

> Face recognition attendance + YOLOv8 exam supervision + real-time analytics

---

## 🏗️ Architecture

eagleeye-unified/
├── backend/ → Node.js + TypeScript + Express + Socket.io
├── frontend/ → React + Vite + Tailwind + Recharts
├── ml/
│ ├── face_service/ → FastAPI + DeepFace (Port 8001)
│ ├── proctor_service/ → FastAPI + YOLOv8 (Port 8002)
│ └── analytics_service/ → FastAPI + scikit-learn (Port 8003)
├── docker/ → Dockerfiles + Nginx config
└── docker-compose.yml


## 🚀 Quick Start

### Option A — Docker (Recommended)
```bash
docker-compose up --build
```
Open: http://localhost:3000

Option B — Local Dev

# Terminal 1 - MongoDB
mongod

# Terminal 2 - Backend
cd backend && npm install && npm run dev

# Terminal 3 - Frontend
cd frontend && npm install && npm run dev

# Terminal 4 - ML Services (optional)
cd ml/face_service && pip install -r requirements.txt && python main.py
cd ml/proctor_service && pip install -r requirements.txt && python main.py
cd ml/analytics_service && pip install -r requirements.txt && python main.py

# 🔑 Default Credentials (Dev)
| Role    | Email                   | Password    |
| ------- | ----------------------- | ----------- |
| Student | student1@example.com    | password123 |
| Faculty | faculty1@university.edu | faculty123  |
| Admin   | admin@university.edu    | admin123    |

# 📡 API Ports

| Service          | Port  |
| ---------------- | ----- |
| Backend (Node)   | 4000  |
| Frontend (React) | 3000  |
| Face Service     | 8001  |
| Proctor Service  | 8002  |
| Analytics        | 8003  |
| MongoDB          | 27017 |

✨ Features
🎭 Face Recognition attendance via DeepFace

📸 YOLOv8 phone + gaze + multi-face detection

📊 Real-time Socket.io live counters

📈 ERP Analytics risk prediction + charts

🔐 Role-based auth (Student/Faculty/HOD/Admin)

📤 CSV/PDF export reports

🌙 Dark UI with Tailwind + Framer Motion