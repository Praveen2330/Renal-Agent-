from fastapi import APIRouter, Depends
from pydantic import BaseModel
from backend.services.notes_service import generate_notes
from backend.auth import verify_clerk_token
from backend.database import get_db
from backend.models.note import Note
from backend.models.document import DocumentChunk

router = APIRouter()

class NoteRequest(BaseModel):
    topic: str
    mode: str
    document_id: str

@router.post("/generate")
async def create_note(
    req: NoteRequest,
    user = Depends(verify_clerk_token),
    db = Depends(get_db),
):
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == req.document_id).limit(10).all()
    chunk_dicts = [{"content": c.content} for c in chunks]
    
    result = await generate_notes(req.topic, req.mode, chunk_dicts)
    
    note = Note(
        user_id=user.id,
        document_id=req.document_id,
        title=req.topic,
        content=result["content"],
        mode=req.mode,
        is_ai_generated=True,
    )
    db.add(note)
    db.commit()
    
    return {"note_id": note.id, "content": note.content}
