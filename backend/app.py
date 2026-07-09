from fastapi import FastAPI, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from pydantic import BaseModel
import time
import sys

# Force UTF-8 output to support emojis and special characters in Windows terminals
sys.stdout.reconfigure(encoding="utf-8")

from rag import get_rag
from config import settings

# --- Schemas for Frontend ---
class QueryRequest(BaseModel):
    question: str

class QueryResponse(BaseModel):
    answer: str
    sources: list[str]
    is_fallback: bool
    question: str
    retrieved_count: int
    stats: dict = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("\n" + "="*50)
    print("🚀 INITIALIZING ULTRA-FAST RAG SYSTEM")
    print("="*50)
    get_rag()
    yield

app = FastAPI(
    title="Leave Policy Assistant — High Performance API",
    description="Optimized RAG system using FAISS, MiniLM, and Phi-3.",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/ask")
async def ask_question(query: str = Query(..., min_length=2)):
    """Optimized GET endpoint for near real-time responses."""
    try:
        engine = get_rag()
        return engine.ask(query)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/query", response_model=QueryResponse)
async def query_post(request: QueryRequest):
    """Compatibility endpoint for the React frontend."""
    try:
        engine = get_rag()
        result = engine.ask(request.question)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/config")
async def get_config():
    """Endpoint for frontend to get current configuration."""
    return {
        "llm_model": settings.LLM_MODEL,
        "embed_model": settings.EMBED_MODEL_HF,
        "chunk_size": settings.CHUNK_SIZE,
        "chunk_overlap": settings.CHUNK_OVERLAP,
        "top_k": settings.TOP_K_DOCS,
        "chroma_collection": "FAISS (Migrated)"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "online",
        "llm": settings.LLM_MODEL,
        "vector_store": "FAISS",
        "embeddings": settings.EMBED_MODEL_HF
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host=settings.API_HOST, port=settings.API_PORT, reload=True)
