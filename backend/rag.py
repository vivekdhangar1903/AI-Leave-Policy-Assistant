import time
import json
import os
from pathlib import Path
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from config import settings

SYSTEM_PROMPT = """You are the official Leave Policy Assistant for this organisation.

STRICT RULES — follow without exception:
1. Answer ONLY using the CONTEXT provided below.
2. If the answer is NOT present in the context, reply EXACTLY:
   "I don't have enough information in the policy documents to answer that."
3. Never guess, infer beyond the context, or use outside knowledge.
4. Always mention the relevant policy section or document name when possible.
5. Be concise, professional, and factual.

CONTEXT:
{context}
"""

USER_TEMPLATE = "Question: {question}"

class UltraFastRAG:
    """
    Refactored RAG Engine optimized for speed and low-resource environments.
    Items optimized:
    - Global resource loading (Embeddings, Index, LLM)
    - Persistent query-level caching
    - Lightweight Phi-3 model
    - FAISS vector search
    - Performance logging
    """
    def __init__(self):
        self.embeddings = None
        self.vectorstore = None
        self.llm = None
        self.cache = {}
        self._load_cache()
        self._initialize_resources()

    def _initialize_resources(self):
        """Load resource heavy models and indexes into memory ONCE."""
        print(f"[INFO] Initializing global RAG resources (Model: {settings.LLM_MODEL})...")
        
        # 1. Embeddings (Local MiniLM)
        self.embeddings = HuggingFaceEmbeddings(
            model_name=settings.EMBED_MODEL_HF,
            model_kwargs={'device': 'cpu'} 
        )
        
        # 2. FAISS Index
        if Path(settings.FAISS_INDEX_PATH).exists():
            self.vectorstore = FAISS.load_local(
                settings.FAISS_INDEX_PATH,
                self.embeddings,
                allow_dangerous_deserialization=True
            )
            print(f"[INFO] FAISS index loaded with {self.vectorstore.index.ntotal} vectors.")
        else:
            print("[WARN] FAISS index folder not found. Please run 'python ingest.py' first.")

        # 3. LLM (Phi-3 via Ollama)
        self.llm = ChatOllama(
            model=settings.LLM_MODEL,
            base_url=settings.OLLAMA_BASE_URL,
            temperature=0.0
        )

    def _load_cache(self):
        """Load persistent cache from disk."""
        if Path(settings.CACHE_FILE).exists():
            try:
                with open(settings.CACHE_FILE, 'r', encoding='utf-8') as f:
                    self.cache = json.load(f)
                print(f"[INFO] Cache loaded with {len(self.cache)} entries.")
            except Exception as e:
                print(f"[WARN] Could not load cache: {e}")
                self.cache = {}

    def _save_cache(self):
        """Persist cache to disk."""
        try:
            with open(settings.CACHE_FILE, 'w', encoding='utf-8') as f:
                json.dump(self.cache, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"[ERROR] Failed to save cache: {e}")

    def ask(self, query: str):
        """Main RAG query pipeline with caching and performance monitoring."""
        
        # 1. Check Cache First
        if query in self.cache:
            print(f"[CACHE] Hit for: '{query}'")
            return self.cache[query]

        if not self.vectorstore:
            return {"answer": "Error: RAG system not initialized. Run ingestion.", "sources": []}

        start_time = time.time()
        
        # 2. Document Retrieval
        retrieval_start = time.time()
        docs = self.vectorstore.similarity_search(query, k=settings.TOP_K_DOCS)
        retrieval_time = time.time() - retrieval_start
        
        # 3. Generation (Phi-3 Optimized Prompt)
        gen_start = time.time()
        
        context_text = "\n\n".join([
            f"[Source: {d.metadata.get('source', 'unknown')}] {d.page_content}" 
            for d in docs
        ])
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", SYSTEM_PROMPT.format(context=context_text)),
            ("human", USER_TEMPLATE)
        ])
        
        chain = prompt | self.llm | StrOutputParser()
        answer = chain.invoke({"question": query})
        
        gen_time = time.time() - gen_start
        total_time = time.time() - start_time
        
        # 4. Performance Logging
        print(f"[PERF] Retrieval: {retrieval_time:.2f}s | Generation: {gen_time:.2f}s | Total: {total_time:.2f}s")
        
        response = {
            "answer": answer.strip(),
            "sources": list(set([d.metadata.get('source', 'unknown') for d in docs])),
            "is_fallback": False,
            "question": query,
            "retrieved_count": len(docs),
            "stats": {
                "retrieval_time": f"{retrieval_time:.2f}s",
                "generation_time": f"{gen_time:.2f}s",
                "total_time": f"{total_time:.2f}s"
            }
        }
        
        # 5. Update Cache
        self.cache[query] = response
        self._save_cache()
        
        return response

# Initialization of singleton engine
# In production, this can be imported in app.py
rag_engine = None

def get_rag():
    global rag_engine
    if rag_engine is None:
        rag_engine = UltraFastRAG()
    return rag_engine
