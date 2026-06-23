from openai import OpenAI
from backend.models.document import DocumentChunk
import json
from backend.config import config

client = OpenAI(api_key=config.OPENAI_API_KEY)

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

    prompt = QUIZ_TEMPLATES.get(quiz_type, QUIZ_TEMPLATES["mcq"])
    diff_instruction = {"easy": "Use basic recall questions.", "medium": "Include application questions.", "hard": "Include analysis and synthesis questions."}.get(difficulty, "")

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

    content = response.choices[0].message.content
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].strip()
        return json.loads(content)
