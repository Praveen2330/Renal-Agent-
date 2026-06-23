from openai import OpenAI
from backend.config import config

client = OpenAI(api_key=config.OPENAI_API_KEY)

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
