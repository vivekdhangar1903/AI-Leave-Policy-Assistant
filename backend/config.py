"""
Central configuration for Leave Policy Assistant.
Edit these values to match your local Ollama setup.
All values can be overridden via the .env file.
"""

from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).parent


class Settings(BaseSettings):
    # --- Models ---
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    LLM_MODEL: str = "llama3"              
    EMBED_MODEL_HF: str = "sentence-transformers/all-MiniLM-L6-v2"

    # --- Storage ---
    FAISS_INDEX_PATH: str = str(BASE_DIR / "faiss_index")
    CACHE_FILE: str = str(BASE_DIR / "query_cache.json")
    CHROMA_PERSIST_DIR: str = str(BASE_DIR / "chroma_db") 
    CHROMA_COLLECTION: str = "leave_policies"

    # --- Ingestion ---
    POLICIES_DIR: str = str(BASE_DIR / "policies")
    CHUNK_SIZE: int = 900               
    CHUNK_OVERLAP: int = 100            

    # --- Retrieval ---
    TOP_K_DOCS: int = 8                 

    # --- API ---
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://192.168.31.165:5173",
        "http://10.129.15.86:5173",
        "http://10.10.15.225:5173",
        "http://localhost:3000",
        "http://localhost:8501",        
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()