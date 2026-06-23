from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import tutor, documents, notes, flashcards, quiz, planner, auth
import os

app = FastAPI(title="DialysisAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(tutor.router, prefix="/api/tutor", tags=["AI Tutor"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(notes.router, prefix="/api/notes", tags=["Notes"])
app.include_router(flashcards.router, prefix="/api/flashcards", tags=["Flashcards"])
app.include_router(quiz.router, prefix="/api/quiz", tags=["Quiz"])
app.include_router(planner.router, prefix="/api/planner", tags=["Study Planner"])

@app.get("/")
def read_root():
    return {"message": "Welcome to DialysisAI API"}
