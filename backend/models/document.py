from sqlalchemy import Column, String, DateTime, BigInteger, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, TEXT
from sqlalchemy.sql import func
import uuid
from backend.database import Base
from sqlalchemy.orm import relationship

class Document(Base):
    __tablename__ = "documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    name = Column(String(500), nullable=False)
    file_type = Column(String(20), nullable=False)
    file_url = Column(TEXT, nullable=False)
    file_size = Column(BigInteger)
    total_pages = Column(Integer)
    total_chunks = Column(Integer, default=0)
    status = Column(String(30), default="uploading")
    chroma_collection_id = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    chunks = relationship("DocumentChunk", back_populates="document")

class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"))
    chunk_index = Column(Integer, nullable=False)
    content = Column(TEXT, nullable=False)
    page_number = Column(Integer)
    chapter = Column(String(255))
    chroma_chunk_id = Column(String(255), unique=True)
    token_count = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    document = relationship("Document", back_populates="chunks")
