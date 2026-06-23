from fastapi import APIRouter, Depends
from pydantic import BaseModel
from backend.services.quiz_service import generate_quiz
from backend.auth import verify_clerk_token
from backend.database import get_db
from backend.models.quiz import Quiz, QuizQuestion

router = APIRouter()

class QuizRequest(BaseModel):
    quiz_type: str
    difficulty: str
    document_id: str

@router.post("/generate")
async def create_quiz(
    req: QuizRequest,
    user = Depends(verify_clerk_token),
    db = Depends(get_db),
):
    questions_data = await generate_quiz(req.document_id, req.quiz_type, req.difficulty, db)
    
    quiz = Quiz(
        user_id=user.id,
        document_id=req.document_id,
        title=f"Generated {req.quiz_type} Quiz",
        quiz_type=req.quiz_type,
        difficulty=req.difficulty,
        total_questions=len(questions_data)
    )
    db.add(quiz)
    db.commit()
    
    for q in questions_data:
        question = QuizQuestion(
            quiz_id=quiz.id,
            question_text=q.get("question"),
            question_type="mcq" if req.quiz_type == "mcq" else "viva",
            options=q.get("options"),
            correct_answer=q.get("correct") or q.get("correct_answer"),
            explanation=q.get("explanation")
        )
        db.add(question)
    db.commit()
    
    return {"quiz_id": quiz.id, "questions": questions_data}
