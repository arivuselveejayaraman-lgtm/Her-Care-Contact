from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=1)


class UserProfile(BaseModel):
    id: str
    username: str
    email: str
    role: Literal["citizen", "researcher", "healthcare_worker", "admin"]
    district: str


class LoginResponse(BaseModel):
    user: UserProfile
    token: str


class KpiMetric(BaseModel):
    id: str
    label: str
    value: Optional[Any] = None
    statusLabel: Optional[str] = None
    sublabel: str
    theme: Literal["pink", "mint", "lavender", "sky"]
    iconName: Literal["activity", "map", "book", "database"]


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[str] = "default"


class ChatCitation(BaseModel):
    title: str
    source: str
    snippet: str


class ChatResponse(BaseModel):
    id: str
    role: Literal["assistant"] = "assistant"
    content: str
    languageDetected: Literal["en", "ta", "ta-en"] = "en"
    safetyFlag: Literal["normal", "urgent_escalation", "insufficient_evidence"] = "normal"
    citations: List[ChatCitation] = []
    timestamp: str
    feedback: Optional[Literal["up", "down"]] = None


class DocumentUploadRequest(BaseModel):
    title: str = Field(..., min_length=2)
    filename: str = Field(..., min_length=3)
    category: str
    fileType: Literal["PDF", "CSV", "XLSX"] = "PDF"
    source: str
    publicationDate: str
    lastVerifiedDate: str = "2026-12-14"
    uploadedBy: str = "Admin User"
    rawText: Optional[str] = None


class KnowledgeDocumentOut(BaseModel):
    id: str
    title: str
    filename: str
    category: str
    fileType: Literal["PDF", "CSV", "XLSX"]
    source: str
    publicationDate: str
    lastVerifiedDate: str
    status: Literal["Approved", "Pending Review", "Indexing", "Extracted"]
    pipelineStage: int
    chunkCount: int
    uploadedBy: str


class FacilityFilter(BaseModel):
    district: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    category: Optional[str] = None
