from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, DECIMAL
from sqlalchemy.dialects.postgresql import UUID, TEXT
from sqlalchemy.sql import func
import uuid
from backend.database import Base
from sqlalchemy.orm import relationship

class FlashcardSet(Base):
    __tablename__ = "flashcard_sets"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="SET NULL"))
    title = Column(String(500), nullable=False)
    subject = Column(String(255))
    total_cards = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    flashcards = relationship("Flashcard", back_populates="flashcard_set")

class Flashcard(Base):
    __tablename__ = "flashcards"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    set_id = Column(UUID(as_uuid=True), ForeignKey("flashcard_sets.id", ondelete="CASCADE"))
    question = Column(TEXT, nullable=False)
    answer = Column(TEXT, nullable=False)
    source_chunk_id = Column(UUID(as_uuid=True), ForeignKey("document_chunks.id", ondelete="SET NULL"))
    difficulty = Column(String(20), default="medium")
    
    next_review = Column(DateTime(timezone=True), server_default=func.now())
    interval_days = Column(Integer, default=1)
    ease_factor = Column(DECIMAL(4, 2), default=2.5)
    review_count = Column(Integer, default=0)
    last_rating = Column(String(20))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    flashcard_set = relationship("FlashcardSet", back_populates="flashcards")
