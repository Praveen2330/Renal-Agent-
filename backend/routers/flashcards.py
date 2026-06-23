from fastapi import APIRouter, Depends
from pydantic import BaseModel
from backend.services.flashcard_service import generate_flashcards
from backend.auth import verify_clerk_token
from backend.database import get_db
from backend.models.flashcard import FlashcardSet, Flashcard

router = APIRouter()

class FlashcardRequest(BaseModel):
    subject: str
    document_id: str

@router.post("/generate")
async def create_flashcards(
    req: FlashcardRequest,
    user = Depends(verify_clerk_token),
    db = Depends(get_db),
):
    cards_data = await generate_flashcards(req.document_id, req.subject, db)
    
    fc_set = FlashcardSet(
        user_id=user.id,
        document_id=req.document_id,
        title=f"{req.subject} Flashcards",
        subject=req.subject,
        total_cards=len(cards_data)
    )
    db.add(fc_set)
    db.commit()
    
    for card in cards_data:
        fc = Flashcard(
            set_id=fc_set.id,
            question=card.get("question"),
            answer=card.get("answer"),
            difficulty=card.get("difficulty", "medium")
        )
        db.add(fc)
    db.commit()
    
    return {"set_id": fc_set.id, "cards": cards_data}
