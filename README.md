# HER-CARE CONNECT

**Your Health. Your Knowledge. Your Empowerment.**

An AI-powered women's healthcare awareness, epidemiological intelligence, and public resource discovery platform built for **Tamil Nadu**.

---

## Overview

HER-CARE CONNECT combines verified public health datasets (**NFHS-4**, **NFHS-5**, and **NFHS-6**), Tamil Nadu government welfare scheme directories, public healthcare facility search via **Model Context Protocol (MCP)**, and a safety-first **LangGraph + ChromaDB RAG** assistant supporting **English**, **Tamil (`தமிழ்`)**, and **Tamil–English** mixed queries.

> [!IMPORTANT]
> HER-CARE CONNECT provides **evidence-based health awareness and public resource information only**. It does not diagnose medical conditions, prescribe medications, or store personal medical records. Emergency queries automatically escalate to Tamil Nadu **108** (Ambulance), **102** (Maternal Helpline), and **14416** (Tele-MANAS).

---

## Key Capabilities

1. **Tamil Nadu Women's Health Intelligence Dashboard**
   - Dynamic KPIs and Recharts visualizations computed from verified NFHS-4 (2015–16), NFHS-5 (2019–21), and NFHS-6 (2023–24) Tamil Nadu datasets ([data/nfhs_tn_verified.json](data/nfhs_tn_verified.json)) extracted from official MoHFW / IIPS fact sheets.
   - Wave filters, district comparisons, urban–rural splits, and CSV export.
   - Full 38-district Tamil Nadu coverage: 32 disaggregated NFHS-5 districts plus explicit `Awaiting Disaggregated Data` status for the 6 newly formed districts (Chengalpattu, Kallakurichi, Mayiladuthurai, Ranipet, Tenkasi, Tirupattur).
2. **10-Category Women's Health Awareness Library**
   - Menstrual Health, Pregnancy & Maternal Health, Reproductive Health, PCOS, Anaemia, Breast Cancer, Cervical Cancer, Menopause, Mental Health, and Nutrition.
3. **Verified Government Healthcare Schemes**
   - Dr. Muthulakshmi Reddy Maternity Benefit Scheme (MRMBS), PMMVY, CMCHIS / AB-PMJAY, JSSK, Anaemia Mukt Bharat (AMB), and Makkalai Thedi Maruthuvam.
4. **Healthcare Facility Discovery (MCP-Integrated)**
   - Search Tamil Nadu public hospitals and PHCs by district, city, PIN code, and facility category via the Python MCP server ([backend/mcp_server/server.py](backend/mcp_server/server.py)).
5. **Preventive Care & Awareness Reminders**
   - Consent-gated, locally managed wellness awareness reminders.
6. **Administrator RAG Knowledge Base Management**
   - 8-stage document ingestion workflow (`Document Upload -> Text Extraction -> Cleaning -> Chunking -> Embeddings -> ChromaDB Indexing -> Retrieval Testing -> Approval`).
   - Only `Approved` documents are eligible for public RAG retrieval.
7. **LangGraph 8-Node Safety & RAG Assistant**
   - `Language Detection -> Intent Classification -> Safety Classification -> Query Transformation -> RAG Retrieval -> Answer Generation -> Citation Verification -> Response`.
   - Runs live with OpenAI (`gpt-4o-mini` + `text-embedding-3-small`) when `OPENAI_API_KEY` is configured, and falls back deterministically offline against the verified bilingual corpus.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide Icons |
| **Backend API** | FastAPI, Pydantic, PyJWT, Uvicorn |
| **AI & RAG** | LangGraph, LangChain Core/OpenAI, OpenAI API, LangSmith |
| **Vector Store** | ChromaDB (`PersistentClient`, local disk persistence — no API key required) |
| **Tool Protocol** | Python MCP SDK (`mcp`) |
| **Database** | SQLite (default local) or PostgreSQL via SQLAlchemy |

---

## Project Structure

```text
.
├── .env.example                             # Sample environment configuration
├── .gitignore
├── README.md
├── NFHS 6 - Key Indicators - TN.pdf         # Official MoHFW/IIPS NFHS-6 Tamil Nadu PDF
├── NFHS 2019-21 - Tamil_Nadu + all districts.pdf
├── data/
│   └── nfhs_tn_verified.json                # Verified NFHS-4/5/6 & 38-district dataset
├── frontend/                                # React + TypeScript + Vite SPA
│   ├── package.json
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       ├── services/api.ts
│       └── types/
└── backend/                                 # FastAPI + LangGraph + ChromaDB + MCP
    ├── pytest.ini
    ├── requirements.txt
    ├── app/
    │   ├── main.py                          # FastAPI routes & health endpoint
    │   ├── config.py                        # Settings & .env loader
    │   ├── models.py                        # Pydantic schemas
    │   ├── db.py                            # SQLite / PostgreSQL repository
    │   ├── data_loader.py                   # NFHS, schemes & topics loader
    │   ├── mcp_client.py                    # Facility & scheme search client
    │   └── rag/
    │       ├── chroma_store.py              # Local persistent ChromaDB + bilingual fallback
    │       ├── ingest.py                    # PDF/CSV/text extraction & chunking pipeline
    │       └── workflow.py                  # 8-node LangGraph safety & RAG workflow
    ├── mcp_server/
    │   └── server.py                        # Standalone MCP server
    └── tests/
        ├── test_data_integrity.py
        ├── test_db_and_ingest.py
        ├── test_mcp_tools.py
        └── test_rag_safety.py
```

---

## Local Setup & Running

### Prerequisites
- **Python 3.11 or 3.12**
- **Node.js 18+ & npm** (recommended: LTS via [nodejs.org](https://nodejs.org/) or `nvm`)

### 1. Environment Variables
```bash
cp .env.example .env
```
By default, the backend runs locally using **SQLite** and **local persistent ChromaDB** (`backend/chroma_db/`) with no external API keys required.

| Variable | Default / Purpose |
| :--- | :--- |
| `DATABASE_URL` | Optional PostgreSQL URL; defaults to local `backend/hercare.db` |
| `JWT_SECRET` | Secret for signing local auth tokens |
| `CORS_ORIGINS` | Allowed frontend origins (`http://localhost:5173,http://127.0.0.1:5173`) |
| `OPENAI_API_KEY` | Optional; enables live GPT generation & OpenAI embeddings |
| `OPENAI_MODEL` | Chat model (`gpt-4o-mini`) |
| `EMBEDDING_MODEL` | Embedding model (`text-embedding-3-small`) |
| `CHROMA_PERSIST_DIR` | Local ChromaDB directory (`./backend/chroma_db`) |
| `CHROMA_COLLECTION` | ChromaDB collection name (`hercare_tn_knowledge`) |
| `LANGCHAIN_TRACING_V2` | Optional LangSmith tracing toggle (`true` / `false`) |
| `LANGCHAIN_API_KEY` | Optional LangSmith API key |
| `LANGCHAIN_PROJECT` | LangSmith project name (`her-care-connect`) |
| `VITE_API_BASE_URL` | Frontend API base URL (`http://localhost:8000/api`) |

### 2. Start the Backend (FastAPI + LangGraph + ChromaDB)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- Health check: `http://localhost:8000/api/health`
- Interactive Swagger docs: `http://localhost:8000/docs`

### 3. Start the Frontend (React + Vite)
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
- Open **http://localhost:5173** in your browser.
- If the backend is not running, the frontend automatically switches to **Verified Local / Demo Data** mode.

### 4. Optional: Standalone MCP Server & Automated Tests
- **MCP Server:**
  ```bash
  cd backend
  source .venv/bin/activate
  python3 -m mcp_server.server
  ```
- **Backend Tests:**
  ```bash
  cd backend
  source .venv/bin/activate
  pytest -v
  ```
- **Frontend Type-Check & Build:**
  ```bash
  cd frontend
  npm run lint
  npm run build
  ```

---

## Key Backend API Endpoints

- `GET /api/health` — Service, SQLite/PostgreSQL, ChromaDB, and LangSmith status
- `POST /api/auth/login` — Role-aware session token generation
- `GET /api/dashboard/overview` — KPIs, state indicators, districts, awareness cards, and reports
- `GET /api/health-insights` — Filterable NFHS-4/5/6 indicators and district metrics
- `GET /api/health-topics` & `GET /api/health-topics/{slug}` — 10-category awareness library
- `GET /api/schemes` & `GET /api/facilities` — Tamil Nadu schemes & MCP-backed facility search
- `POST /api/chat`, `GET /api/chat/history`, `POST /api/chat/{msg_id}/feedback` — LangGraph RAG assistant
- `GET /api/documents`, `POST /api/documents/upload`, `POST /api/documents/upload-file`, `POST /api/documents/{doc_id}/approve`, `POST /api/documents/{doc_id}/reindex` — Admin RAG knowledge base workflow
- `GET /api/reminders`, `POST /api/reminders`, `PATCH /api/reminders/{rem_id}`, `DELETE /api/reminders/{rem_id}` — Preventive care reminders
