from fastapi import APIRouter, Depends
from pydantic import BaseModel
from backend.services.planner_service import generate_study_plan
from backend.auth import verify_clerk_token
from backend.database import get_db
from backend.models.study_plan import StudyPlan
from datetime import datetime

router = APIRouter()

class PlannerRequest(BaseModel):
    exam_date: str
    daily_hours: int
    weak_topics: list[str]

@router.post("/generate")
async def create_planner(
    req: PlannerRequest,
    user = Depends(verify_clerk_token),
    db = Depends(get_db),
):
    plan_data = await generate_study_plan(user.id, req.exam_date, req.daily_hours, req.weak_topics, db)
    
    plan = StudyPlan(
        user_id=user.id,
        exam_date=datetime.strptime(req.exam_date, "%Y-%m-%d").date(),
        daily_hours=req.daily_hours,
        weak_topics=req.weak_topics,
        schedule=plan_data.get("schedule")
    )
    db.add(plan)
    db.commit()
    
    return {"plan_id": plan.id, "plan": plan_data}
