async def generate_study_plan(user_id: str, exam_date: str, daily_hours: int, weak_topics: list, db) -> dict:
    return {
        "schedule": {
            "week1": [{"day": "Monday", "tasks": [{"topic": weak_topics[0] if weak_topics else "Review", "duration": daily_hours, "type": "Reading"}]}]
        }
    }
