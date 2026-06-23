from openai import OpenAI
from backend.rag.embedder import embed_texts, get_or_create_collection, upsert_chunks
from backend.database import get_db
from backend.models.document import DocumentChunk
import os, json
from backend.config import config

client = OpenAI(api_key=config.OPENAI_API_KEY)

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
            if results["documents"] and len(results["documents"]) > 0:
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
            "retrieved_chunk_count": 0,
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
