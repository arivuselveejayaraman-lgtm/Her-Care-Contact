import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import List

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None


BASE_DIR = Path(__file__).resolve().parents[2]
DATA_FILE = BASE_DIR / "data" / "nfhs_tn_verified.json"

if load_dotenv is not None:
    load_dotenv(BASE_DIR / ".env")


def _resolve_chroma_dir() -> str:
    raw = os.getenv("CHROMA_PERSIST_DIR", "").strip()
    if not raw:
        return str(BASE_DIR / "backend" / "chroma_db")
    path = Path(raw)
    return str(path if path.is_absolute() else (BASE_DIR / path).resolve())


@dataclass
class Settings:
    app_name: str = "HER-CARE CONNECT API"
    app_version: str = "1.0.0"
    database_url: str = field(
        default_factory=lambda: os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'backend' / 'hercare.db'}")
    )
    jwt_secret: str = field(default_factory=lambda: os.getenv("JWT_SECRET", "change-me-in-production-dev-secret"))
    openai_api_key: str = field(default_factory=lambda: os.getenv("OPENAI_API_KEY", ""))
    openai_model: str = field(default_factory=lambda: os.getenv("OPENAI_MODEL", "gpt-4o-mini"))
    embedding_model: str = field(default_factory=lambda: os.getenv("EMBEDDING_MODEL", "text-embedding-3-small"))
    chroma_persist_dir: str = field(default_factory=_resolve_chroma_dir)
    chroma_collection: str = field(default_factory=lambda: os.getenv("CHROMA_COLLECTION", "hercare_tn_knowledge"))
    langsmith_api_key: str = field(default_factory=lambda: os.getenv("LANGCHAIN_API_KEY", ""))
    langsmith_project: str = field(default_factory=lambda: os.getenv("LANGCHAIN_PROJECT", "her-care-connect"))
    cors_origins: List[str] = field(
        default_factory=lambda: os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    )


settings = Settings()
