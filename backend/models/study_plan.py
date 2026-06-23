from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Date, Boolean
from sqlalchemy.dialects.postgresql import UUID, TEXT, JSONB, ARRAY
from sqlalchemy.sql import func
import uuid
from backend.database import Base

class StudyPlan(Base):
    __tablename__ = "study_plans"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    exam_date = Column(Date, nullable=False)
    daily_hours = Column(Integer, default=4)
    weak_topics = Column(ARRAY(TEXT))
    schedule = Column(JSONB)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
