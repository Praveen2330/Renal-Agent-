from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from backend.services.rag_service import answer_question
from backend.auth import verify_clerk_token
from backend.database import get_db
from backend.models.document import Document
from backend.models.chat import ChatMessage, ChatSession

router = APIRouter()

class QuestionRequest(BaseModel):
    question: str
    session_id: str | None = None

@router.post("/ask")
async def ask_question(
    req: QuestionRequest,
    user = Depends(verify_clerk_token),
    db = Depends(get_db),
):
    # Get user's document collections
    docs = db.query(Document).filter(
        Document.user_id == user.id,
        Document.status == "indexed"
    ).all()
    collection_names = [d.chroma_collection_id for d in docs]

    if not collection_names:
        raise HTTPException(
            status_code=400,
            detail="No indexed documents found. Please upload textbooks first."
        )

    result = await answer_question(req.question, user.id, collection_names, db)

    # Save to chat history
    if req.session_id:
        msg = ChatMessage(
            session_id=req.session_id,
            role="assistant",
            content=result["answer"],
            retrieved_chunks=result["sources"],
            confidence_score=result["confidence"],
            diagram_mermaid=result["diagram"],
        )
        db.add(msg)
        db.commit()

    return result
