from fastapi import APIRouter, UploadFile, File, Depends, BackgroundTasks
from backend.services.document_processor import DocumentProcessor
from backend.rag.embedder import upsert_chunks
from supabase import create_client
from backend.auth import verify_clerk_token
from backend.database import get_db
from backend.models.document import Document, DocumentChunk
import uuid, os
from backend.config import config

router = APIRouter()
processor = DocumentProcessor()
supabase = create_client(config.SUPABASE_URL, config.SUPABASE_KEY) if config.SUPABASE_URL else None

async def process_document_background(document_id: str, file_bytes: bytes, db):
    """Background task: OCR → chunk → embed → store in ChromaDB."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    try:
        doc.status = "processing"
        db.commit()

        pages = processor.extract_text_from_pdf(file_bytes)
        chunks = processor.chunk_pages(pages, document_id)

        # Save chunks to PostgreSQL
        for chunk in chunks:
            db_chunk = DocumentChunk(**chunk)
            db.add(db_chunk)

        collection_name = f"user_{doc.user_id}_doc_{document_id}"
        upsert_chunks(collection_name, chunks)

        doc.total_chunks = len(chunks)
        doc.total_pages = len(pages)
        doc.chroma_collection_id = collection_name
        doc.status = "indexed"
        db.commit()
    except Exception as e:
        doc.status = "failed"
        db.commit()
        raise e

@router.post("/upload")
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    user = Depends(verify_clerk_token),
    db = Depends(get_db),
):
    file_bytes = await file.read()
    doc_id = str(uuid.uuid4())

    # Upload to Supabase Storage
    file_url = ""
    if supabase:
        storage_path = f"documents/{user.id}/{doc_id}/{file.filename}"
        supabase.storage.from_("dialysisai").upload(storage_path, file_bytes)
        file_url = supabase.storage.from_("dialysisai").get_public_url(storage_path)

    doc = Document(
        id=doc_id,
        user_id=user.id,
        name=file.filename,
        file_type=file.filename.split(".")[-1].lower(),
        file_url=file_url,
        file_size=len(file_bytes),
        status="processing",
    )
    db.add(doc)
    db.commit()

    background_tasks.add_task(process_document_background, doc_id, file_bytes, db)
    return {"document_id": doc_id, "status": "processing"}
