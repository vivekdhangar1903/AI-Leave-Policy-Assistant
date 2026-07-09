"""
Ingestion Pipeline v2 — Ultra-Fast RAG
=====================================
Refactored to use:
  - FAISS (local vector search)
  - all-MiniLM-L6-v2 (lightweight local embeddings)
  - One-time processing with disk persistence
"""

import os
import sys
import time
import argparse
from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

from config import settings

# Force UTF-8 output
sys.stdout.reconfigure(encoding="utf-8")

# Pin working directory
os.chdir(Path(__file__).parent)     

SKIP_FILENAMES = {"readme.txt", "sample_policy.txt"}

def load_documents(policies_dir: str) -> list:
    """Load policy documents from the specified directory."""
    policies_path = Path(policies_dir)
    pdf_paths = list(policies_path.glob("**/*.pdf"))
    txt_paths = [
        p for p in policies_path.glob("**/*.txt")
        if p.name.lower() not in SKIP_FILENAMES
    ]
    all_paths = pdf_paths + txt_paths

    if not all_paths:
        print(f"[ERROR] No policy files found in '{policies_dir}'.")
        sys.exit(1)

    print(f"[INFO] Found {len(all_paths)} policy file(s).")
    all_docs = []

    for path in all_paths:
        print(f"       Loading -> {path.name}")
        try:
            loader = (
                PyPDFLoader(str(path))
                if path.suffix.lower() == ".pdf"
                else TextLoader(str(path), encoding="utf-8")
            )
            docs = loader.load()
            for doc in docs:
                doc.metadata["source"] = path.name
            all_docs.extend(docs)
        except Exception as e:
            print(f"       [WARN] Skipping '{path.name}' — {e}")

    print(f"[INFO] Total pages/docs loaded: {len(all_docs)}")
    return all_docs

def split_documents(docs: list) -> list:
    """Split documents into smaller chunks for processing."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = splitter.split_documents(docs)
    print(f"[INFO] Created {len(chunks)} chunks.")
    return chunks

def run_ingestion(reset: bool = False):
    """Execution pipeline for document ingestion and FAISS indexing."""
    start_time = time.time()
    
    # 1. Load & Chunk
    docs = load_documents(settings.POLICIES_DIR)
    chunks = split_documents(docs)
    
    # 2. Embeddings Model (Local CPU/GPU)
    print(f"[INFO] Loading embedding model: {settings.EMBED_MODEL_HF}")
    embeddings = HuggingFaceEmbeddings(
        model_name=settings.EMBED_MODEL_HF,
        model_kwargs={'device': 'cpu'} 
    )
    
    # 3. FAISS Search Index
    index_path = Path(settings.FAISS_INDEX_PATH)
    
    if index_path.exists() and not reset:
        print(f"[INFO] Loading existing FAISS index from {index_path}")
        vectorstore = FAISS.load_local(
            str(index_path), 
            embeddings, 
            allow_dangerous_deserialization=True
        )
        print("[INFO] Appending new documents to existing index.")
        vectorstore.add_documents(chunks)
    else:
        print("[INFO] Creating fresh FAISS index...")
        vectorstore = FAISS.from_documents(chunks, embeddings)
    
    # 4. Persist to disk
    print(f"[INFO] Saving FAISS index to {index_path}")
    vectorstore.save_local(str(index_path))
    
    # Verification
    sqlite_check = index_path / "index.faiss"
    if sqlite_check.exists():
        print(f"[SUCCESS] FAISS index verified at {sqlite_check}")
        print(f"[VERIFY] Total vectors in index: {vectorstore.index.ntotal}")
    
    elapsed = time.time() - start_time
    print(f"\n=== Ingestion Complete in {elapsed:.2f}s ✓ ===\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--reset", action="store_true", help="Wipe existing index")
    args = parser.parse_args()
    
    run_ingestion(reset=args.reset)