# 📋 Leave Policy Assistant

A **production-ready, zero-hallucination HR chatbot** that answers employee questions strictly from ingested leave policy documents.

Built with: **Ollama** (local LLM) · **LangChain** · **ChromaDB** · **FastAPI** · **React + TypeScript + Vite**

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)               │
│  Chat UI → SuggestedQuestions → MessageBubble            │
│  StatusBar (dev mode) → ChatInput                        │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTP POST /query
┌─────────────────────▼───────────────────────────────────┐
│                  BACKEND (FastAPI)                        │
│                                                          │
│  ┌─────────────┐    ┌──────────────────────────────┐    │
│  │  Fallback   │    │       RAG Pipeline            │    │
│  │  AIML Rules │    │                               │    │
│  │  (greetings,│    │  Query → ChromaDB retrieval   │    │
│  │   balance,  │    │       → Ollama LLM            │    │
│  │   OOB)      │    │       → Structured response   │    │
│  └─────────────┘    └──────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│              LOCAL INFRASTRUCTURE                         │
│  Ollama (llama3 / mistral)   nomic-embed-text            │
│  ChromaDB (persistent)       PDF policies folder         │
└─────────────────────────────────────────────────────────┘
```

---

## Folder Structure

```
leave-policy-assistant/
├── Modelfile                     # Optional: custom Ollama model config
├── README.md
│
├── backend/
│   ├── config.py                 # Central config (models, paths, ports)
│   ├── ingest.py                 # PDF → chunks → embeddings → ChromaDB
│   ├── rag_chain.py              # RAG pipeline + fallback rules
│   ├── main.py                   # FastAPI server
│   ├── app_streamlit.py          # Streamlit quick-test UI
│   ├── evaluate.py               # Groundedness test suite
│   ├── requirements.txt
│   ├── policies/                 # ← DROP YOUR PDF FILES HERE
│   │   └── README.txt
│   └── chroma_db/                # Auto-created by ingest.py
│
└── frontend/
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── package.json
    ├── .env.example
    └── src/
        ├── main.tsx
        ├── App.tsx               # Main layout + chat assembly
        ├── index.css             # Tailwind + custom animations
        ├── api/
        │   └── client.ts         # Axios API client
        ├── hooks/
        │   ├── useChat.ts        # Chat state management
        │   └── useHealth.ts      # Backend health polling
        ├── types/
        │   └── index.ts          # TypeScript interfaces
        └── components/
            ├── MessageBubble.tsx
            ├── TypingIndicator.tsx
            ├── ChatInput.tsx
            ├── StatusBar.tsx     # Health + dev mode panel
            └── SuggestedQuestions.tsx
```

---

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Python | 3.11+ | |
| Node.js | 18+ | |
| Ollama | latest | https://ollama.ai |
| RAM | 8 GB min | 16 GB recommended for llama3 |

---

## Setup Instructions

### Step 1 — Install and Start Ollama

```bash
# macOS / Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Pull the LLM
ollama pull llama3          # or: ollama pull mistral

# Pull the embedding model
ollama pull nomic-embed-text

# Verify Ollama is running
curl http://localhost:11434/api/tags
```

### Step 2 — Backend Setup

```bash
cd backend

# Create a virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Customise settings
cp .env.example .env          # Edit .env if needed
```

### Step 3 — Add Your Policy Documents

```bash
# Copy your PDF files into the policies folder
cp /path/to/your/*.pdf backend/policies/
```

### Step 4 — Ingest Documents

```bash
cd backend
python ingest.py

# To wipe and re-ingest:
python ingest.py --reset
```

### Step 5 — Start the FastAPI Server

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Verify: http://localhost:8000/health
# API Docs: http://localhost:8000/docs
```

### Step 6 — (Optional) Quick Test with Streamlit

```bash
cd backend
streamlit run app_streamlit.py
# Opens at http://localhost:8501
```

### Step 7 — Frontend Setup

```bash
cd frontend

# Install Node dependencies
npm install

# Copy env file
cp .env.example .env

# Start development server
npm run dev
# Opens at http://localhost:5173

# Build for production
npm run build
```

---

## Optional: Custom Ollama Model (Extra Hallucination Guard)

```bash
# From the project root
ollama create leave-bot -f Modelfile

# Then edit backend/config.py:
LLM_MODEL = "leave-bot"
```

---

## Running Evaluation Tests

```bash
cd backend
python evaluate.py
```

Edit `evaluate.py` → `TEST_CASES` to match the actual content of your PDFs.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/query` | Main RAG query |
| GET | `/health` | Ollama + ChromaDB status |
| GET | `/config` | Current model/chunk settings |
| POST | `/ingest/trigger` | Re-run ingestion via API |
| GET | `/docs` | Interactive Swagger UI |

### Example Query

```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"question": "How many days of annual leave do employees get?"}'
```

```json
{
  "answer": "According to Section 3.1 of the Annual Leave Policy, employees are entitled to 21 working days of annual leave per year.",
  "sources": ["annual_leave_policy.pdf (p.4)"],
  "is_fallback": false,
  "question": "How many days of annual leave do employees get?"
}
```

---

## Configuration Reference

All settings live in `backend/config.py` and can be overridden via `.env`:

| Variable | Default | Description |
|----------|---------|-------------|
| `LLM_MODEL` | `llama3` | Ollama LLM model name |
| `EMBED_MODEL` | `nomic-embed-text` | Ollama embedding model |
| `CHUNK_SIZE` | `500` | Characters per chunk |
| `CHUNK_OVERLAP` | `50` | Overlap between chunks |
| `TOP_K_DOCS` | `4` | Retrieved chunks per query |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server URL |
| `API_PORT` | `8000` | FastAPI port |

---

## Troubleshooting

**"No PDF files found"** → Ensure `.pdf` files are in `backend/policies/`

**"Ollama unreachable"** → Run `ollama serve` or check if it's installed

**Slow responses** → Normal for local LLMs; llama3 needs ~8 GB RAM. Try `mistral` for faster responses on lower-spec machines.

**ChromaDB errors after code changes** → Run `python ingest.py --reset` to rebuild the collection.

**CORS errors in browser** → Ensure `CORS_ORIGINS` in `config.py` includes your frontend URL.

---

## Zero-Hallucination Design

The system enforces factual grounding at three levels:

1. **System Prompt** — LLM is explicitly told to only use provided context and to say "I don't know" otherwise.
2. **Temperature = 0** — Deterministic output; no creative generation.
3. **Fallback Layer** — Greetings, balance checks, and off-topic queries are intercepted *before* the LLM sees them — no opportunity to invent answers.
