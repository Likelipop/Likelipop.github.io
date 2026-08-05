from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import time

app = FastAPI(title="Likelipop Personal Portfolio Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory score storage for Vercel Serverless (can be extended to DB/Redis easily)
LEADERBOARD_DATA = [
    {"player": "Neo", "score": 420, "date": "2026-08-01"},
    {"player": "Dat_Tran (Owner)", "score": 350, "date": "2026-08-05"},
    {"player": "CyberSnake", "score": 280, "date": "2026-08-04"},
    {"player": "ByteHunter", "score": 190, "date": "2026-08-03"},
    {"player": "Visitor_404", "score": 120, "date": "2026-08-06"},
]

class ScoreSubmission(BaseModel):
    player: str
    score: int

@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "service": "Python FastAPI Serverless Backend",
        "timestamp": time.time()
    }

@app.get("/api/snake/leaderboard")
def get_leaderboard():
    sorted_scores = sorted(LEADERBOARD_DATA, key=lambda x: x["score"], reverse=True)
    return {"leaderboard": sorted_scores[:10]}

@app.post("/api/snake/score")
def submit_score(submission: ScoreSubmission):
    if not submission.player or submission.score <= 0:
        raise HTTPException(status_code=400, detail="Invalid submission data")
    
    new_entry = {
        "player": submission.player[:15],
        "score": submission.score,
        "date": time.strftime("%Y-%m-%d")
    }
    LEADERBOARD_DATA.append(new_entry)
    LEADERBOARD_DATA.sort(key=lambda x: x["score"], reverse=True)
    
    return {
        "message": "Score submitted successfully!",
        "rank": LEADERBOARD_DATA.index(new_entry) + 1,
        "leaderboard": LEADERBOARD_DATA[:10]
    }
