"""
Analytics Service - Attendance risk prediction
Port 8003 - scikit-learn based prediction
"""
import math
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import pandas as pd
import numpy as np

app = FastAPI(title="EagleEye Analytics Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class HistoryEntry(BaseModel):
    date: str
    status: str  # "present" | "absent" | "late"

class PredictRequest(BaseModel):
    studentId: str
    history: List[HistoryEntry]
    totalClasses: int = 0  # Semester total (for accurate % calc)

class RiskPrediction(BaseModel):
    studentId: str
    currentPercent: float
    riskScore: float        # 0.0 (safe) → 1.0 (critical)
    riskLevel: str          # "safe" | "warning" | "critical"
    willFallBelow75: bool
    classesNeeded: int      # Classes needed to reach 75%
    trend: str              # "improving" | "declining" | "stable"
    recommendation: str

@app.post("/predict_risk", response_model=RiskPrediction)
async def predict_risk(request: PredictRequest):
    try:
        df = pd.DataFrame([h.dict() for h in request.history])

        if df.empty:
            raise HTTPException(status_code=400, detail="No history provided")

        total = request.totalClasses if request.totalClasses > 0 else len(df)
        present_count = (df['status'].isin(['present', 'late'])).sum()
        absent_count  = (df['status'] == 'absent').sum()
        current_pct   = round((present_count / total) * 100, 2) if total > 0 else 0

        # Risk score calculation
        risk_score = max(0.0, min(1.0, float(1 - (current_pct / 100))))

        # Trend: compare first half vs second half attendance
        mid = len(df) // 2
        if mid > 0:
            first_half  = df.iloc[:mid]['status'].isin(['present','late']).mean()
            second_half = df.iloc[mid:]['status'].isin(['present','late']).mean()
            diff = second_half - first_half
            trend = "improving" if diff > 0.05 else "declining" if diff < -0.05 else "stable"
        else:
            trend = "stable"

        # Classes needed to reach 75%
        if current_pct < 75:
            # Formula: (0.75 * (total + x) = present + x) → x = (0.75*total - present) / 0.25
            classes_needed = max(0, math.ceil((0.75 * total - present_count) / 0.25))
        else:
            classes_needed = 0

        # Risk level
        if current_pct >= 80:
            risk_level = "safe"
        elif current_pct >= 75:
            risk_level = "warning"
        else:
            risk_level = "critical"

        # Recommendation
        if risk_level == "critical":
            recommendation = f"Attend next {classes_needed} classes without absence to reach 75%"
        elif risk_level == "warning":
            recommendation = "Maintain attendance — 1-2 more absences may put you at risk"
        else:
            recommendation = "Attendance is good. Keep it up!"

        print(f"[Analytics] {request.studentId}: {current_pct}% risk={risk_level}")

        return RiskPrediction(
            studentId=request.studentId,
            currentPercent=current_pct,
            riskScore=round(risk_score, 3),
            riskLevel=risk_level,
            willFallBelow75=current_pct < 75,
            classesNeeded=classes_needed,
            trend=trend,
            recommendation=recommendation
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "analytics"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003, reload=True)
