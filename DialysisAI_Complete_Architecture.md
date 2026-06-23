# DialysisAI — Complete System Architecture & Implementation Guide

> **Educational platform only.** Never provides diagnosis, treatment advice, or clinical decisions.

---

## 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│   Next.js 15 + TypeScript + TailwindCSS + shadcn/ui             │
│   Pages: Dashboard, AI Tutor, Notes, Flashcards, Quiz, Planner  │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS / REST / WebSocket
┌────────────────────────▼────────────────────────────────────────┐
│                      API GATEWAY                                 │
│             FastAPI (Python) — Railway deployment                │
│   Auth middleware (Clerk JWT verification)                       │
└──────┬────────────┬──────────────┬──────────────┬───────────────┘
       │            │              │              │
   ┌───▼───┐   ┌───▼───┐    ┌────▼───┐    ┌────▼────┐
   │Tutor  │   │Notes  │    │Quiz/FC │    │Planner  │
   │Service│   │Service│    │Service │    │Service  │
   └───┬───┘   └───┬───┘    └────┬───┘    └────┬────┘
       │            │              │              │
┌──────▼────────────▼──────────────▼──────────────▼──────────────┐
│                      RAG PIPELINE                                │
│   LangChain → Embeddings (OpenAI) → ChromaDB (Vector Store)     │
└──────────────────────────┬──────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                    DATA LAYER                                    │
│  PostgreSQL (structured)  +  Supabase Storage (files)           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Complete Folder Structure

```
dialysisai/
├── frontend/                          # Next.js 15 app
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── sign-in/page.tsx
│   │   │   └── sign-up/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx             # Sidebar + topbar shell
│   │   │   ├── page.tsx               # Dashboard
│   │   │   ├── tutor/page.tsx         # AI Tutor
│   │   │   ├── notes/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── flashcards/page.tsx
│   │   │   ├── quiz/page.tsx
│   │   │   ├── planner/page.tsx
│   │   │   ├── documents/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── api/
│   │   │   └── webhooks/clerk/route.ts
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                        # shadcn/ui components
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Topbar.tsx
│   │   │   └── MobileNav.tsx
│   │   ├── tutor/
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── SourceChip.tsx
│   │   │   ├── DiagramRenderer.tsx    # Mermaid.js wrapper
│   │   │   └── ConfidenceBadge.tsx
│   │   ├── notes/
│   │   │   ├── NotesList.tsx
│   │   │   ├── NoteEditor.tsx
│   │   │   └── ModeSelector.tsx
│   │   ├── flashcards/
│   │   │   ├── FlashCard.tsx
│   │   │   ├── CardGrid.tsx
│   │   │   └── RatingButtons.tsx
│   │   ├── quiz/
│   │   │   ├── QuizQuestion.tsx
│   │   │   ├── OptionItem.tsx
│   │   │   └── QuizResults.tsx
│   │   └── documents/
│   │       ├── UploadZone.tsx
│   │       ├── DocumentList.tsx
│   │       └── ChunkViewer.tsx
│   ├── hooks/
│   │   ├── useChat.ts
│   │   ├── useDocuments.ts
│   │   └── useFlashcards.ts
│   ├── lib/
│   │   ├── api.ts                     # Axios instance
│   │   └── utils.ts
│   └── types/
│       └── index.ts
│
├── backend/                           # FastAPI app
│   ├── main.py
│   ├── config.py
│   ├── database.py                    # SQLAlchemy setup
│   ├── models/
│   │   ├── user.py
│   │   ├── document.py
│   │   ├── note.py
│   │   ├── flashcard.py
│   │   ├── quiz.py
│   │   ├── chat.py
│   │   └── study_plan.py
│   ├── routers/
│   │   ├── tutor.py
│   │   ├── documents.py
│   │   ├── notes.py
│   │   ├── flashcards.py
│   │   ├── quiz.py
│   │   ├── planner.py
│   │   └── auth.py
│   ├── services/
│   │   ├── rag_service.py             # Core RAG logic
│   │   ├── document_processor.py     # PDF/OCR/chunking
│   │   ├── embedding_service.py
│   │   ├── notes_service.py
│   │   ├── flashcard_service.py
│   │   ├── quiz_service.py
│   │   └── planner_service.py
│   ├── rag/
│   │   ├── chunker.py
│   │   ├── embedder.py
│   │   ├── retriever.py
│   │   ├── generator.py
│   │   └── citations.py
│   └── requirements.txt
│
└── docker-compose.yml
```

---

## 3. PostgreSQL Database Schema

```sql
-- Users (synced from Clerk)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  institution VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents (uploaded textbooks)
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(500) NOT NULL,
  file_type VARCHAR(20) NOT NULL,          -- pdf, pptx, docx
  file_url TEXT NOT NULL,                  -- Supabase Storage URL
  file_size BIGINT,
  total_pages INT,
  total_chunks INT DEFAULT 0,
  status VARCHAR(30) DEFAULT 'uploading', -- uploading, processing, indexed, failed
  chroma_collection_id VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document chunks (for source verification)
CREATE TABLE document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  chunk_index INT NOT NULL,
  content TEXT NOT NULL,
  page_number INT,
  chapter VARCHAR(255),
  chroma_chunk_id VARCHAR(255) UNIQUE,
  token_count INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat history
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL,              -- user, assistant
  content TEXT NOT NULL,
  retrieved_chunks JSONB,                 -- [{chunk_id, score, content, source}]
  confidence_score DECIMAL(5,2),
  diagram_mermaid TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notes
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  title VARCHAR(500) NOT NULL,
  content TEXT,
  mode VARCHAR(30) DEFAULT 'detailed',   -- beginner, detailed, exam
  subject VARCHAR(255),
  source_chunks JSONB,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Flashcards
CREATE TABLE flashcard_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  title VARCHAR(500) NOT NULL,
  subject VARCHAR(255),
  total_cards INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  set_id UUID REFERENCES flashcard_sets(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  source_chunk_id UUID REFERENCES document_chunks(id) ON DELETE SET NULL,
  difficulty VARCHAR(20) DEFAULT 'medium',
  -- Spaced repetition fields
  next_review TIMESTAMPTZ DEFAULT NOW(),
  interval_days INT DEFAULT 1,
  ease_factor DECIMAL(4,2) DEFAULT 2.5,
  review_count INT DEFAULT 0,
  last_rating VARCHAR(20),               -- again, hard, good, easy
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quizzes
CREATE TABLE quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  title VARCHAR(500) NOT NULL,
  quiz_type VARCHAR(30) NOT NULL,        -- mcq, viva, case_based
  difficulty VARCHAR(20) DEFAULT 'medium',
  total_questions INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type VARCHAR(30) DEFAULT 'mcq',
  options JSONB,                         -- [{label: "A", text: "..."}]
  correct_answer VARCHAR(10),
  explanation TEXT,
  source_chunk_id UUID REFERENCES document_chunks(id) ON DELETE SET NULL
);

CREATE TABLE quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  answers JSONB,
  score DECIMAL(5,2),
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Study plans
CREATE TABLE study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  exam_date DATE NOT NULL,
  daily_hours INT DEFAULT 4,
  weak_topics TEXT[],
  schedule JSONB,                        -- {week: [{day, tasks: [{topic, duration, type}]}]}
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bookmarks
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  chunk_id UUID REFERENCES document_chunks(id) ON DELETE CASCADE,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, chunk_id)
);

-- Indexes
CREATE INDEX idx_chunks_document ON document_chunks(document_id);
CREATE INDEX idx_messages_session ON chat_messages(session_id);
CREATE INDEX idx_flashcards_next_review ON flashcards(next_review);
CREATE INDEX idx_flashcards_set ON flashcards(set_id);
CREATE INDEX idx_notes_user ON notes(user_id);
```

---

## 4. RAG Pipeline — Complete Implementation

### 4a. Document Processor (`backend/services/document_processor.py`)

```python
import fitz  # PyMuPDF
import pytesseract
from PIL import Image
import io
from langchain.text_splitter import RecursiveCharacterTextSplitter
from typing import List, Dict
import uuid

class DocumentProcessor:
    def __init__(self):
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50,
            separators=["\n\n", "\n", ". ", " ", ""],
        )

    def extract_text_from_pdf(self, file_bytes: bytes) -> List[Dict]:
        """Extract text with page numbers, falling back to OCR for scanned pages."""
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        pages = []
        for page_num, page in enumerate(doc, 1):
            text = page.get_text("text").strip()
            if len(text) < 50:   # likely scanned
                pix = page.get_pixmap(dpi=300)
                img = Image.open(io.BytesIO(pix.tobytes("png")))
                text = pytesseract.image_to_string(img)
            if text.strip():
                pages.append({"page": page_num, "text": text.strip()})
        doc.close()
        return pages

    def chunk_pages(self, pages: List[Dict], document_id: str) -> List[Dict]:
        """Split pages into overlapping chunks with metadata."""
        chunks = []
        for page_data in pages:
            page_chunks = self.splitter.split_text(page_data["text"])
            for i, chunk_text in enumerate(page_chunks):
                chunks.append({
                    "id": str(uuid.uuid4()),
                    "document_id": document_id,
                    "content": chunk_text,
                    "page_number": page_data["page"],
                    "chunk_index": len(chunks),
                    "token_count": len(chunk_text.split()),
                })
        return chunks
```

### 4b. Embedding & Vector Store (`backend/rag/embedder.py`)

```python
import chromadb
from openai import OpenAI
from typing import List, Dict
import os

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
chroma_client = chromadb.HttpClient(
    host=os.getenv("CHROMA_HOST", "localhost"),
    port=int(os.getenv("CHROMA_PORT", "8000")),
)

def get_or_create_collection(collection_name: str):
    return chroma_client.get_or_create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"},
    )

def embed_texts(texts: List[str]) -> List[List[float]]:
    response = client.embeddings.create(
        input=texts,
        model="text-embedding-3-small",
    )
    return [item.embedding for item in response.data]

def upsert_chunks(collection_name: str, chunks: List[Dict]):
    collection = get_or_create_collection(collection_name)
    batch_size = 100
    for i in range(0, len(chunks), batch_size):
        batch = chunks[i:i+batch_size]
        texts = [c["content"] for c in batch]
        embeddings = embed_texts(texts)
        collection.upsert(
            ids=[c["id"] for c in batch],
            embeddings=embeddings,
            documents=texts,
            metadatas=[{
                "document_id": c["document_id"],
                "page_number": c["page_number"],
                "chunk_index": c["chunk_index"],
            } for c in batch],
        )
```

### 4c. RAG Service — Core (`backend/services/rag_service.py`)

```python
from openai import OpenAI
from backend.rag.embedder import embed_texts, get_or_create_collection
from backend.database import get_db
from backend.models.document import DocumentChunk
import os, json

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

SYSTEM_PROMPT = """You are DialysisAI, an educational tutor for Renal Dialysis Technology students.

CRITICAL RULES:
1. ONLY answer using the provided context from textbooks. Do not use other knowledge.
2. If context is insufficient, say: "I couldn't find enough information in your uploaded textbooks."
3. NEVER provide clinical advice, diagnosis, or treatment recommendations.
4. Structure EVERY answer as:
   - Explanation (2-4 paragraphs)
   - Key Points (bullet list)
   - Mermaid diagram (if applicable, wrapped in ```mermaid ... ```)
   - Source references (from context metadata)
   - Confidence: X% (your estimate of how well context supports the answer)

This is strictly an educational platform."""

async def answer_question(
    question: str,
    user_id: str,
    collection_names: list[str],
    db,
) -> dict:
    # 1. Embed the question
    q_embedding = embed_texts([question])[0]

    # 2. Retrieve from all user collections
    all_results = []
    for cname in collection_names:
        try:
            col = get_or_create_collection(cname)
            results = col.query(
                query_embeddings=[q_embedding],
                n_results=5,
                include=["documents", "metadatas", "distances"],
            )
            for i, doc in enumerate(results["documents"][0]):
                all_results.append({
                    "content": doc,
                    "metadata": results["metadatas"][0][i],
                    "score": 1 - results["distances"][0][i],  # cosine similarity
                })
        except Exception:
            continue

    # 3. Sort by score, take top 6
    all_results.sort(key=lambda x: x["score"], reverse=True)
    top_chunks = all_results[:6]

    if not top_chunks:
        return {
            "answer": "I couldn't find relevant information in your uploaded textbooks for this question.",
            "sources": [],
            "confidence": 0,
            "diagram": None,
        }

    # 4. Build context
    context = "\n\n---\n\n".join([
        f"[Source: {c['metadata'].get('document_name','Unknown')}, "
        f"Page {c['metadata'].get('page_number','?')}]\n{c['content']}"
        for c in top_chunks
    ])

    # 5. Generate answer
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"CONTEXT FROM TEXTBOOKS:\n{context}\n\nQUESTION: {question}"},
        ],
        temperature=0.2,
        max_tokens=1500,
    )

    raw_answer = response.choices[0].message.content

    # 6. Extract diagram if present
    diagram = None
    if "```mermaid" in raw_answer:
        start = raw_answer.index("```mermaid") + 10
        end = raw_answer.index("```", start)
        diagram = raw_answer[start:end].strip()

    # 7. Calculate average confidence
    avg_score = sum(c["score"] for c in top_chunks) / len(top_chunks)
    confidence = round(avg_score * 100, 1)

    return {
        "answer": raw_answer,
        "sources": [
            {
                "document_name": c["metadata"].get("document_name"),
                "page_number": c["metadata"].get("page_number"),
                "chunk_content": c["content"][:200] + "...",
                "similarity_score": round(c["score"], 3),
            }
            for c in top_chunks
        ],
        "confidence": confidence,
        "diagram": diagram,
        "retrieved_chunk_count": len(top_chunks),
    }
```

---

## 5. FastAPI Backend — Main Routes

### `backend/main.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import tutor, documents, notes, flashcards, quiz, planner

app = FastAPI(title="DialysisAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tutor.router, prefix="/api/tutor", tags=["AI Tutor"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(notes.router, prefix="/api/notes", tags=["Notes"])
app.include_router(flashcards.router, prefix="/api/flashcards", tags=["Flashcards"])
app.include_router(quiz.router, prefix="/api/quiz", tags=["Quiz"])
app.include_router(planner.router, prefix="/api/planner", tags=["Study Planner"])
```

### `backend/routers/tutor.py`

```python
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from backend.services.rag_service import answer_question
from backend.auth import verify_clerk_token
from backend.database import get_db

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
```

### `backend/routers/documents.py`

```python
from fastapi import APIRouter, UploadFile, File, Depends, BackgroundTasks
from backend.services.document_processor import DocumentProcessor
from backend.services.rag_service import upsert_chunks
from supabase import create_client
import uuid, os

router = APIRouter()
processor = DocumentProcessor()
supabase = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))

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
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = None,
    user = Depends(verify_clerk_token),
    db = Depends(get_db),
):
    file_bytes = await file.read()
    doc_id = str(uuid.uuid4())

    # Upload to Supabase Storage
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
```

---

## 6. Notes Generator Service

```python
# backend/services/notes_service.py

NOTE_PROMPTS = {
    "beginner": "Generate simple, easy-to-understand notes for a first-year student. Use simple language, define all medical terms.",
    "detailed": "Generate comprehensive, detailed notes with full explanations, mechanisms, and clinical context.",
    "exam": "Generate concise exam-focused notes. Include: key definitions, important values/numbers, diagrams, comparison tables, and high-yield facts.",
}

async def generate_notes(topic: str, mode: str, chunks: list[dict]) -> dict:
    context = "\n\n".join([c["content"] for c in chunks[:8]])
    prompt = NOTE_PROMPTS.get(mode, NOTE_PROMPTS["detailed"])

    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": f"You are a medical education expert. {prompt} Only use provided textbook content."},
            {"role": "user", "content": f"TEXTBOOK CONTENT:\n{context}\n\nGenerate {mode} notes for: {topic}"},
        ],
        temperature=0.3,
        max_tokens=2000,
    )
    return {"content": response.choices[0].message.content, "mode": mode}
```

---

## 7. Flashcard Generator

```python
# backend/services/flashcard_service.py

async def generate_flashcards(document_id: str, subject: str, db) -> list[dict]:
    chunks = db.query(DocumentChunk).filter(
        DocumentChunk.document_id == document_id
    ).limit(20).all()

    context = "\n\n".join([c.content for c in chunks])

    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": """Generate flashcards from textbook content.
Return ONLY a valid JSON array. Each card: {"question": "...", "answer": "...", "difficulty": "easy|medium|hard"}
No markdown, no preamble. Pure JSON array only."""},
            {"role": "user", "content": f"Create 15 flashcards from this content about {subject}:\n\n{context}"},
        ],
        temperature=0.3,
        max_tokens=2000,
    )

    import json
    cards = json.loads(response.choices[0].message.content)
    return cards
```

---

## 8. Quiz Generator

```python
# backend/services/quiz_service.py

QUIZ_TEMPLATES = {
    "mcq": "Generate 10 MCQ questions with 4 options (A-D) each. Mark correct answer.",
    "viva": "Generate 10 open-ended viva questions with detailed model answers.",
    "case_based": "Generate 3 clinical case scenarios with 3 questions each based on dialysis complications.",
}

async def generate_quiz(document_id: str, quiz_type: str, difficulty: str, db) -> list[dict]:
    chunks = db.query(DocumentChunk).filter(
        DocumentChunk.document_id == document_id
    ).limit(15).all()
    context = "\n\n".join([c.content for c in chunks])

    prompt = QUIZ_TEMPLATES[quiz_type]
    diff_instruction = {"easy": "Use basic recall questions.", "medium": "Include application questions.", "hard": "Include analysis and synthesis questions."}[difficulty]

    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": f"""You are a medical exam question writer. {prompt} {diff_instruction}
Return ONLY valid JSON array. For MCQ: [{{"question":"...","options":[{{"label":"A","text":"..."}}],"correct":"B","explanation":"..."}}]
Only use provided textbook content."""},
            {"role": "user", "content": f"Generate quiz from:\n\n{context}"},
        ],
        temperature=0.4,
    )

    import json
    return json.loads(response.choices[0].message.content)
```

---

## 9. Frontend — Key Components

### DiagramRenderer.tsx

```tsx
"use client";
import { useEffect, useRef } from "react";
import mermaid from "mermaid";

interface Props { diagram: string; }

export function DiagramRenderer({ diagram }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme: "neutral" });
    if (ref.current) {
      mermaid.render("diagram-" + Date.now(), diagram).then(({ svg }) => {
        ref.current!.innerHTML = svg;
      });
    }
  }, [diagram]);

  return (
    <div
      ref={ref}
      className="bg-muted rounded-lg p-4 my-3 overflow-x-auto"
    />
  );
}
```

### ChatMessage.tsx (with source verification)

```tsx
import { DiagramRenderer } from "./DiagramRenderer";
import { SourceChip } from "./SourceChip";
import { ConfidenceBadge } from "./ConfidenceBadge";

interface Source {
  document_name: string;
  page_number: number;
  chunk_content: string;
  similarity_score: number;
}

interface Props {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  confidence?: number;
  diagram?: string;
}

export function ChatMessage({ role, content, sources, confidence, diagram }: Props) {
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-4 py-2.5 max-w-[80%] text-sm">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 max-w-[90%]">
      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-medium flex-shrink-0 mt-1">
        AI
      </div>
      <div className="flex-1">
        <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
          {content}
        </div>
        {diagram && <DiagramRenderer diagram={diagram} />}
        {sources && sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {sources.map((s, i) => (
              <SourceChip key={i} source={s} />
            ))}
          </div>
        )}
        {confidence !== undefined && (
          <ConfidenceBadge score={confidence} />
        )}
      </div>
    </div>
  );
}
```

### useChat.ts hook

```typescript
"use client";
import { useState } from "react";
import { api } from "@/lib/api";

interface Message { role: "user" | "assistant"; content: string; sources?: any[]; confidence?: number; diagram?: string; }

export function useChat(sessionId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function sendMessage(question: string) {
    const userMsg: Message = { role: "user", content: question };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    try {
      const res = await api.post("/api/tutor/ask", { question, session_id: sessionId });
      const { answer, sources, confidence, diagram } = res.data;
      setMessages(prev => [...prev, {
        role: "assistant",
        content: answer,
        sources,
        confidence,
        diagram,
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I encountered an error retrieving from your textbooks. Please try again.",
      }]);
    } finally {
      setIsLoading(false);
    }
  }

  return { messages, isLoading, sendMessage };
}
```

---

## 10. Environment Variables

### Frontend (`.env.local`)
```
NEXT_PUBLIC_API_URL=https://your-api.railway.app
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### Backend (`.env`)
```
DATABASE_URL=postgresql://user:pass@host:5432/dialysisai
OPENAI_API_KEY=sk-...
CHROMA_HOST=localhost
CHROMA_PORT=8000
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJ...
CLERK_SECRET_KEY=sk_live_...
FRONTEND_URL=https://dialysisai.vercel.app
```

---

## 11. `requirements.txt`

```
fastapi==0.115.0
uvicorn==0.30.0
sqlalchemy==2.0.35
alembic==1.13.3
psycopg2-binary==2.9.9
pydantic==2.9.2
python-multipart==0.0.12
openai==1.51.0
langchain==0.3.0
langchain-openai==0.2.0
chromadb==0.5.15
pymupdf==1.24.11
pytesseract==0.3.13
Pillow==10.4.0
supabase==2.9.1
python-dotenv==1.0.1
clerk-backend-api==1.0.0
```

---

## 12. Deployment Guide

### Frontend → Vercel
```bash
cd frontend
npx create-next-app@latest . --typescript --tailwind --app
npx shadcn-ui@latest init
vercel --prod
```

### Backend → Railway
```bash
# Procfile
web: uvicorn backend.main:app --host 0.0.0.0 --port $PORT

# Deploy
railway login
railway init
railway up
```

### ChromaDB → Railway (Docker)
```yaml
# docker-compose.yml (for local dev)
version: "3"
services:
  chroma:
    image: chromadb/chroma:latest
    ports:
      - "8000:8000"
    volumes:
      - chroma_data:/chroma/chroma

  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: dialysisai
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data

volumes:
  chroma_data:
  pg_data:
```

---

## 13. MVP Roadmap

### Week 1–2: Foundation
- [ ] Next.js + FastAPI scaffold
- [ ] Clerk authentication
- [ ] PostgreSQL schema + migrations (Alembic)
- [ ] Basic document upload to Supabase

### Week 3–4: RAG Core
- [ ] PDF processor + OCR pipeline
- [ ] ChromaDB integration + embeddings
- [ ] `/api/tutor/ask` endpoint working end-to-end
- [ ] Source citation display in frontend

### Week 5–6: Study Tools
- [ ] Notes generator (3 modes)
- [ ] Flashcard generator + spaced repetition logic
- [ ] Quiz generator (MCQ + Viva)
- [ ] Mermaid diagram rendering

### Week 7–8: Polish & Deploy
- [ ] Study planner
- [ ] Dashboard analytics
- [ ] Mobile responsive UI
- [ ] Deploy to Vercel + Railway
- [ ] Load testing, error handling

---

## 14. Key Design Decisions

| Decision | Choice | Reason |
|---|---|---|
| Vector DB | ChromaDB | Open source, easy Docker deploy, Python-native |
| Embeddings | OpenAI text-embedding-3-small | Cost-effective, high quality |
| LLM | GPT-4o | Best instruction following for structured RAG output |
| Chunking | 500 tokens, 50 overlap | Balance between context richness and retrieval precision |
| Auth | Clerk | Fastest to implement, handles JWT automatically |
| File storage | Supabase | Free tier generous, pairs well with Postgres |
| Deployment | Vercel + Railway | Zero-config, generous free tiers for MVP |

---

*DialysisAI — strictly educational. Never for clinical decisions.*
