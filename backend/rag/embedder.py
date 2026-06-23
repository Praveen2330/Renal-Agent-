import chromadb
from openai import OpenAI
from typing import List, Dict
import os
from backend.config import config

client = OpenAI(api_key=config.OPENAI_API_KEY)

# Lazy client — created on first use so startup doesn't fail if ChromaDB is down
_chroma_client = None

def get_chroma_client():
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.HttpClient(
            host=config.CHROMA_HOST,
            port=config.CHROMA_PORT,
        )
    return _chroma_client

def get_or_create_collection(collection_name: str):
    return get_chroma_client().get_or_create_collection(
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
