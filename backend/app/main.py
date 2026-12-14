import os
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import jwt
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .config import settings
from .data_loader import (
    AWARENESS_CARDS,
    GOVERNMENT_SCHEMES,
    HEALTH_TOPICS,
    REPORTS_DATA,
    load_nfhs_data,
)
from .db import db_repo
from .mcp_client import mcp_client
from .models import (
    ChatRequest,
    DocumentUploadRequest,
    LoginRequest,
    LoginResponse,
    UserProfile,
)
from .rag.ingest import extract_text_from_bytes, run_ingestion_pipeline
from .rag.chroma_store import knowledge_store
from .rag.workflow import run_hercare_rag_workflow

# Enable LangSmith tracing automatically when LANGCHAIN_API_KEY is configured
if settings.langsmith_api_key:
    os.environ.setdefault("LANGCHAIN_TRACING_V2", "true")
    os.environ.setdefault("LANGCHAIN_API_KEY", settings.langsmith_api_key)
    os.environ.setdefault("LANGCHAIN_PROJECT", settings.langsmith_project)

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-Powered Women's Healthcare Awareness and Intelligence Platform for Tamil Nadu.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatFeedbackRequest(BaseModel):
    feedback: Optional[str] = None


class ReminderCreateRequest(BaseModel):
    title: str
    category: str = "Personal Wellness Reminder"
    frequency: str = "One-time awareness prompt"
    notes: str = "User-configured educational reminder; consult a clinician for personalised schedules."
    nextDate: str
    enabled: bool = True


class ReminderToggleRequest(BaseModel):
    enabled: bool


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "database_mode": "postgresql" if db_repo.use_postgres else "sqlite",
        "chroma_connected": bool(knowledge_store._chroma_client),
        "vector_db": "chromadb",
        "langsmith_enabled": bool(settings.langsmith_api_key),
    }


@app.post("/api/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    email = payload.email.strip().lower()
    if "arivu" in email:
        username = "Arivuselvee"
    else:
        username = email.split("@")[0].replace(".", " ").replace("_", " ").title() or "User"

    if "admin" in email:
        role = "admin"
    elif "research" in email:
        role = "researcher"
    else:
        role = "healthcare_worker"

    user = UserProfile(
        id="usr-tn-001",
        username=username,
        email=payload.email,
        role=role,
        district="Chennai",
    )
    token = jwt.encode(
        {"sub": user.id, "email": user.email, "role": user.role},
        settings.jwt_secret,
        algorithm="HS256",
    )
    return LoginResponse(user=user, token=token)


@app.get("/api/dashboard/overview")
def get_dashboard_overview() -> Dict[str, Any]:
    nfhs = load_nfhs_data()
    docs = db_repo.list_documents()
    approved_docs = [d for d in docs if d["status"] == "Approved"]
    connected_reports = [r for r in REPORTS_DATA if r["connected"]]
    covered_districts = sum(1 for d in nfhs["districts"] if d.get("data_available"))
    total_districts = len(nfhs["districts"])

    kpis = [
        {
            "id": "indicators",
            "label": "Health Indicators Tracked",
            "value": len(nfhs["state_indicators"]),
            "sublabel": "Verified NFHS-4, NFHS-5 & NFHS-6 indicators",
            "theme": "pink",
            "iconName": "activity",
        },
        {
            "id": "districts",
            "label": "Districts Covered",
            "value": f"{covered_districts} / {total_districts}",
            "sublabel": "32 NFHS-5 districts + 6 awaiting NFHS-6 split",
            "theme": "mint",
            "iconName": "map",
        },
        {
            "id": "resources",
            "label": "Verified Knowledge Resources",
            "value": sum(d["chunkCount"] for d in approved_docs),
            "sublabel": f"{len(approved_docs)} approved RAG documents indexed",
            "theme": "lavender",
            "iconName": "book",
        },
        {
            "id": "sources",
            "label": "Data Sources Connected",
            "value": f"{len(connected_reports):02d}",
            "sublabel": "MoHFW NFHS-5/6, TN Health & Schemes",
            "theme": "sky",
            "iconName": "database",
        },
    ]

    return {
        "kpis": kpis,
        "state_indicators": nfhs["state_indicators"],
        "districts": nfhs["districts"],
        "awareness_cards": AWARENESS_CARDS,
        "reports": REPORTS_DATA,
        "last_verified_date": "14 Dec 2026",
        "data_mode": "live_backend",
    }


@app.get("/api/health-insights")
def get_health_insights(
    year: str = Query("all"),
    district: str = Query("all"),
    category: str = Query("all"),
) -> Dict[str, Any]:
    nfhs = load_nfhs_data()
    indicators = nfhs["state_indicators"]
    if category != "all":
        indicators = [i for i in indicators if i["category"].lower() == category.lower()]
    districts = nfhs["districts"]
    if district != "all":
        districts = [d for d in districts if d["id"] == district.lower() or d["name"].lower() == district.lower()]
    return {
        "year": year,
        "state_indicators": indicators,
        "districts": districts,
        "last_verified": "2026-12-14",
    }


@app.get("/api/districts")
def get_districts() -> List[Dict[str, Any]]:
    return load_nfhs_data()["districts"]


@app.get("/api/health-topics")
def get_health_topics() -> List[Dict[str, Any]]:
    return HEALTH_TOPICS


@app.get("/api/health-topics/{slug}")
def get_health_topic_detail(slug: str) -> Dict[str, Any]:
    topic = next((t for t in HEALTH_TOPICS if t["slug"] == slug), None)
    if not topic:
        raise HTTPException(status_code=404, detail="Health topic not found")
    return topic


@app.get("/api/schemes")
def get_schemes(category: Optional[str] = None, query: Optional[str] = None) -> List[Dict[str, Any]]:
    return mcp_client.search_schemes(category=category, query=query)


@app.get("/api/facilities")
def get_facilities(
    district: Optional[str] = None,
    city: Optional[str] = None,
    pincode: Optional[str] = None,
    category: Optional[str] = None,
) -> List[Dict[str, Any]]:
    return mcp_client.search_facilities(district=district, city=city, pincode=pincode, category=category)


@app.post("/api/chat")
def post_chat(payload: ChatRequest) -> Dict[str, Any]:
    user_msg = {
        "id": f"user-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "role": "user",
        "content": payload.message,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    db_repo.save_chat_message(user_msg, session_id=payload.session_id or "default")

    assistant_msg = run_hercare_rag_workflow(payload.message)
    db_repo.save_chat_message(assistant_msg, session_id=payload.session_id or "default")
    return assistant_msg


@app.post("/api/chat/{msg_id}/feedback")
def update_chat_feedback(msg_id: str, payload: ChatFeedbackRequest) -> Dict[str, Any]:
    updated = db_repo.update_chat_feedback(msg_id, payload.feedback)
    return {"updated": updated, "msg_id": msg_id, "feedback": payload.feedback}


@app.get("/api/chat/history")
def get_chat_history(session_id: str = "default") -> List[Dict[str, Any]]:
    return db_repo.get_chat_history(session_id=session_id)


@app.post("/api/documents/upload")
def upload_document(payload: DocumentUploadRequest) -> Dict[str, Any]:
    doc_id = f"doc-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    ingest_res = run_ingestion_pipeline(
        doc_id=doc_id,
        title=payload.title,
        source=payload.source,
        raw_text=payload.rawText or f"{payload.title} from {payload.source}",
        auto_approve=False,
    )
    record = {
        "id": doc_id,
        "title": payload.title,
        "filename": payload.filename,
        "category": payload.category,
        "fileType": payload.fileType,
        "source": payload.source,
        "publicationDate": payload.publicationDate,
        "lastVerifiedDate": payload.lastVerifiedDate,
        "status": "Pending Review",
        "pipelineStage": ingest_res["pipeline_stage"],
        "chunkCount": ingest_res["chunk_count"],
        "uploadedBy": payload.uploadedBy,
    }
    return db_repo.insert_document(record)


@app.post("/api/documents/upload-file")
async def upload_document_file(
    file: UploadFile = File(...),
    title: str = Form(...),
    category: str = Form(...),
    source: str = Form(...),
    publicationDate: str = Form("2026-12-14"),
    uploadedBy: str = Form("Admin User"),
) -> Dict[str, Any]:
    content = await file.read()
    filename = file.filename or "uploaded_document.pdf"
    ext = filename.rsplit(".", 1)[-1].upper() if "." in filename else "PDF"
    file_type = ext if ext in ("PDF", "CSV", "XLSX") else "PDF"
    raw_text = extract_text_from_bytes(filename, content)

    doc_id = f"doc-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    ingest_res = run_ingestion_pipeline(
        doc_id=doc_id,
        title=title,
        source=source,
        raw_text=raw_text,
        auto_approve=False,
    )
    record = {
        "id": doc_id,
        "title": title,
        "filename": filename,
        "category": category,
        "fileType": file_type,
        "source": source,
        "publicationDate": publicationDate,
        "lastVerifiedDate": "2026-12-14",
        "status": "Pending Review",
        "pipelineStage": ingest_res["pipeline_stage"],
        "chunkCount": ingest_res["chunk_count"],
        "uploadedBy": uploadedBy,
    }
    return db_repo.insert_document(record)


@app.get("/api/documents")
def list_documents() -> List[Dict[str, Any]]:
    return db_repo.list_documents()


@app.post("/api/documents/{doc_id}/approve")
def approve_document(doc_id: str) -> Dict[str, Any]:
    knowledge_store.set_document_approval(doc_id, True)
    updated = db_repo.update_document_status(doc_id, "Approved", 7, "2026-12-14")
    return {"approved": True, "document": updated}


@app.post("/api/documents/{doc_id}/reindex")
def reindex_document(doc_id: str) -> Dict[str, Any]:
    updated = db_repo.update_document_status(doc_id, "Approved", 7, "2026-12-14")
    return {"reindexed": True, "document": updated}


@app.get("/api/reports")
def get_reports() -> List[Dict[str, Any]]:
    return REPORTS_DATA


@app.get("/api/reminders")
def get_reminders() -> List[Dict[str, Any]]:
    return db_repo.list_reminders()


@app.post("/api/reminders")
def create_reminder(payload: ReminderCreateRequest) -> Dict[str, Any]:
    rem = {
        "id": f"rem-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "title": payload.title,
        "category": payload.category,
        "frequency": payload.frequency,
        "notes": payload.notes,
        "nextDate": payload.nextDate,
        "enabled": payload.enabled,
    }
    return db_repo.insert_reminder(rem)


@app.patch("/api/reminders/{rem_id}")
def toggle_reminder(rem_id: str, payload: ReminderToggleRequest) -> Dict[str, Any]:
    updated = db_repo.toggle_reminder(rem_id, payload.enabled)
    if not updated:
        raise HTTPException(status_code=404, detail="Reminder not found")
    return updated


@app.delete("/api/reminders/{rem_id}")
def delete_reminder(rem_id: str) -> Dict[str, Any]:
    deleted = db_repo.delete_reminder(rem_id)
    return {"deleted": deleted, "id": rem_id}
