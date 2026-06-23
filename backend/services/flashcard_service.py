from openai import OpenAI
from backend.models.document import DocumentChunk
import json
from backend.config import config

client = OpenAI(api_key=config.OPENAI_API_KEY)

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

    content = response.choices[0].message.content
    try:
        cards = json.loads(content)
    except json.JSONDecodeError:
        # Strip codeblocks if any
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].strip()
        cards = json.loads(content)
    return cards
