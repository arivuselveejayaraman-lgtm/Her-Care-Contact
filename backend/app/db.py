import json
import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Optional
from .config import settings


def _sqlite_path() -> Path:
    url = settings.database_url
    if url.startswith("sqlite:///"):
        return Path(url.replace("sqlite:///", "", 1))
    return Path(__file__).resolve().parents[1] / "hercare.db"


SEED_DOCS = [
    ("doc-nfhs6-tn", "NFHS-6 Key Indicators – Tamil Nadu (2023-24)", "NFHS 6 - Key Indicators - TN.pdf", "Epidemiological Data", "PDF", "Ministry of Health & Family Welfare (MoHFW) / IIPS", "2024-06-01", "2026-12-14", "Approved", 7, 28, "System Ingestion"),
    ("doc-nfhs5-tn-all", "NFHS-5 Compendium of Fact Sheets – Tamil Nadu & 32 Districts (2019-21)", "NFHS 2019-21 - Tamil_Nadu + all districts.pdf", "District Health Statistics", "PDF", "IIPS Mumbai & MoHFW", "2021-11-24", "2026-12-14", "Approved", 7, 384, "System Ingestion"),
    ("doc-amb-guidelines", "Anaemia Mukt Bharat Operational & Clinical Guidance", "AMB_Guidelines_MoHFW_Reference.pdf", "Anaemia & Nutrition", "PDF", "MoHFW National Health Mission", "2023-03-15", "2026-12-14", "Approved", 7, 64, "Dr. Kavitha S."),
    ("doc-npncd-screening", "NP-NCD Operational Guidelines for Breast & Cervical Cancer Screening", "NP_NCD_Women_Screening.pdf", "Preventive Screening", "PDF", "Directorate General of Health Services, MoHFW", "2023-08-10", "2026-12-14", "Approved", 7, 52, "Dr. Kavitha S."),
    ("doc-tn-schemes-csv", "Tamil Nadu Women's Welfare & Health Schemes Matrix (2026)", "TN_Womens_Health_Schemes_2026.csv", "Government Schemes", "CSV", "TN Health & Family Welfare Dept", "2026-01-20", "2026-12-14", "Pending Review", 6, 18, "Admin Coordinator"),
]

SEED_REMINDERS = [
    ("rem-hb", "Haemoglobin & Anaemia Awareness Check", "Anaemia Awareness", "Every 6 months (general wellness awareness)", "Discuss routine haemoglobin screening during clinic visits, especially if experiencing fatigue.", "2027-01-15", 1),
    ("rem-bp-sugar", "Annual Blood Pressure & Blood Sugar Check", "NCD Prevention", "Yearly (adults 30+ or per clinician advice)", "Aligns with NP-NCD and Makkalai Thedi Maruthuvam community screening.", "2027-02-01", 1),
    ("rem-cancer-consult", "Discuss Preventive Cervical & Breast Screening with Doctor", "Preventive Screening", "Periodic consultation reminder (women 30+)", "Ask your gynaecologist or PHC doctor about VIA/Pap and Clinical Breast Examination intervals.", "2027-03-10", 0),
]


class DatabaseRepository:
    """
    Persistence repository supporting PostgreSQL via SQLAlchemy when DATABASE_URL
    starts with 'postgresql', and local SQLite (sqlite3) out-of-the-box.
    """

    def __init__(self) -> None:
        self.use_postgres = settings.database_url.startswith("postgresql")
        self._pg_engine = None
        self._SessionLocal = None
        self._pg_models: Dict[str, Any] = {}

        if self.use_postgres:
            try:
                self._init_postgres()
                return
            except Exception:
                # Fall back to local SQLite if PostgreSQL driver or server is unavailable
                self.use_postgres = False

        self.db_path = _sqlite_path()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_sqlite()

    def _init_postgres(self) -> None:
        from sqlalchemy import Boolean, Column, Integer, String, Text, create_engine
        from sqlalchemy.orm import declarative_base, sessionmaker

        Base = declarative_base()

        class KnowledgeDocumentORM(Base):
            __tablename__ = "knowledge_documents"
            id = Column(String, primary_key=True)
            title = Column(String, nullable=False)
            filename = Column(String, nullable=False)
            category = Column(String, nullable=False)
            file_type = Column(String, nullable=False)
            source = Column(String, nullable=False)
            publication_date = Column(String, nullable=False)
            last_verified_date = Column(String, nullable=False)
            status = Column(String, nullable=False)
            pipeline_stage = Column(Integer, nullable=False)
            chunk_count = Column(Integer, nullable=False)
            uploaded_by = Column(String, nullable=False)

        class ChatHistoryORM(Base):
            __tablename__ = "chat_history"
            id = Column(String, primary_key=True)
            session_id = Column(String, nullable=False, index=True)
            role = Column(String, nullable=False)
            content = Column(Text, nullable=False)
            language_detected = Column(String)
            safety_flag = Column(String)
            citations_json = Column(Text)
            feedback = Column(String)
            timestamp = Column(String, nullable=False)

        class PreventiveReminderORM(Base):
            __tablename__ = "preventive_reminders"
            id = Column(String, primary_key=True)
            title = Column(String, nullable=False)
            category = Column(String, nullable=False)
            frequency = Column(String, nullable=False)
            notes = Column(Text, nullable=False)
            next_date = Column(String, nullable=False)
            enabled = Column(Boolean, default=True)

        self._pg_engine = create_engine(settings.database_url, pool_pre_ping=True)
        Base.metadata.create_all(self._pg_engine)
        self._SessionLocal = sessionmaker(bind=self._pg_engine)
        self._pg_models = {
            "doc": KnowledgeDocumentORM,
            "chat": ChatHistoryORM,
            "reminder": PreventiveReminderORM,
        }

        with self._SessionLocal() as session:
            if session.query(KnowledgeDocumentORM).count() == 0:
                for row in SEED_DOCS:
                    session.add(
                        KnowledgeDocumentORM(
                            id=row[0], title=row[1], filename=row[2], category=row[3],
                            file_type=row[4], source=row[5], publication_date=row[6],
                            last_verified_date=row[7], status=row[8], pipeline_stage=row[9],
                            chunk_count=row[10], uploaded_by=row[11],
                        )
                    )
            if session.query(PreventiveReminderORM).count() == 0:
                for rem in SEED_REMINDERS:
                    session.add(
                        PreventiveReminderORM(
                            id=rem[0], title=rem[1], category=rem[2], frequency=rem[3],
                            notes=rem[4], next_date=rem[5], enabled=bool(rem[6]),
                        )
                    )
            session.commit()

    def _connect_sqlite(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        return conn

    def _init_sqlite(self) -> None:
        with self._connect_sqlite() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS knowledge_documents (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    filename TEXT NOT NULL,
                    category TEXT NOT NULL,
                    file_type TEXT NOT NULL,
                    source TEXT NOT NULL,
                    publication_date TEXT NOT NULL,
                    last_verified_date TEXT NOT NULL,
                    status TEXT NOT NULL,
                    pipeline_stage INTEGER NOT NULL,
                    chunk_count INTEGER NOT NULL,
                    uploaded_by TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chat_history (
                    id TEXT PRIMARY KEY,
                    session_id TEXT NOT NULL,
                    role TEXT NOT NULL,
                    content TEXT NOT NULL,
                    language_detected TEXT,
                    safety_flag TEXT,
                    citations_json TEXT,
                    feedback TEXT,
                    timestamp TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS preventive_reminders (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    category TEXT NOT NULL,
                    frequency TEXT NOT NULL,
                    notes TEXT NOT NULL,
                    next_date TEXT NOT NULL,
                    enabled INTEGER NOT NULL
                )
                """
            )
            # Ensure feedback column exists if an older DB file existed
            cols = [r["name"] for r in conn.execute("PRAGMA table_info(chat_history)").fetchall()]
            if "feedback" not in cols:
                conn.execute("ALTER TABLE chat_history ADD COLUMN feedback TEXT")

            if conn.execute("SELECT COUNT(*) FROM knowledge_documents").fetchone()[0] == 0:
                conn.executemany(
                    "INSERT INTO knowledge_documents VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    SEED_DOCS,
                )
            if conn.execute("SELECT COUNT(*) FROM preventive_reminders").fetchone()[0] == 0:
                conn.executemany(
                    "INSERT INTO preventive_reminders VALUES (?, ?, ?, ?, ?, ?, ?)",
                    SEED_REMINDERS,
                )
            conn.commit()

    # --- Knowledge Documents ---
    def list_documents(self) -> List[Dict[str, Any]]:
        if self.use_postgres:
            Doc = self._pg_models["doc"]
            with self._SessionLocal() as session:
                rows = session.query(Doc).order_by(Doc.last_verified_date.desc()).all()
                return [
                    {
                        "id": r.id, "title": r.title, "filename": r.filename, "category": r.category,
                        "fileType": r.file_type, "source": r.source, "publicationDate": r.publication_date,
                        "lastVerifiedDate": r.last_verified_date, "status": r.status,
                        "pipelineStage": r.pipeline_stage, "chunkCount": r.chunk_count, "uploadedBy": r.uploaded_by,
                    }
                    for r in rows
                ]
        with self._connect_sqlite() as conn:
            rows = conn.execute("SELECT * FROM knowledge_documents ORDER BY last_verified_date DESC").fetchall()
            return [
                {
                    "id": r["id"], "title": r["title"], "filename": r["filename"], "category": r["category"],
                    "fileType": r["file_type"], "source": r["source"], "publicationDate": r["publication_date"],
                    "lastVerifiedDate": r["last_verified_date"], "status": r["status"],
                    "pipelineStage": r["pipeline_stage"], "chunkCount": r["chunk_count"], "uploadedBy": r["uploaded_by"],
                }
                for r in rows
            ]

    def insert_document(self, doc: Dict[str, Any]) -> Dict[str, Any]:
        if self.use_postgres:
            Doc = self._pg_models["doc"]
            with self._SessionLocal() as session:
                session.add(
                    Doc(
                        id=doc["id"], title=doc["title"], filename=doc["filename"], category=doc["category"],
                        file_type=doc["fileType"], source=doc["source"], publication_date=doc["publicationDate"],
                        last_verified_date=doc["lastVerifiedDate"], status=doc["status"],
                        pipeline_stage=doc["pipelineStage"], chunk_count=doc["chunkCount"], uploaded_by=doc["uploadedBy"],
                    )
                )
                session.commit()
            return doc
        with self._connect_sqlite() as conn:
            conn.execute(
                "INSERT INTO knowledge_documents VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    doc["id"], doc["title"], doc["filename"], doc["category"], doc["fileType"],
                    doc["source"], doc["publicationDate"], doc["lastVerifiedDate"], doc["status"],
                    doc["pipelineStage"], doc["chunkCount"], doc["uploadedBy"],
                ),
            )
            conn.commit()
        return doc

    def update_document_status(self, doc_id: str, status: str, stage: int, verified_date: str) -> Optional[Dict[str, Any]]:
        if self.use_postgres:
            Doc = self._pg_models["doc"]
            with self._SessionLocal() as session:
                row = session.query(Doc).filter(Doc.id == doc_id).first()
                if row:
                    row.status = status
                    row.pipeline_stage = stage
                    row.last_verified_date = verified_date
                    session.commit()
            return next((d for d in self.list_documents() if d["id"] == doc_id), None)
        with self._connect_sqlite() as conn:
            conn.execute(
                "UPDATE knowledge_documents SET status = ?, pipeline_stage = ?, last_verified_date = ? WHERE id = ?",
                (status, stage, verified_date, doc_id),
            )
            conn.commit()
        return next((d for d in self.list_documents() if d["id"] == doc_id), None)

    # --- Chat History & Feedback ---
    def save_chat_message(self, msg: Dict[str, Any], session_id: str = "default") -> None:
        if self.use_postgres:
            Chat = self._pg_models["chat"]
            with self._SessionLocal() as session:
                session.merge(
                    Chat(
                        id=msg["id"], session_id=session_id, role=msg["role"], content=msg["content"],
                        language_detected=msg.get("languageDetected", "en"),
                        safety_flag=msg.get("safetyFlag", "normal"),
                        citations_json=json.dumps(msg.get("citations", [])),
                        feedback=msg.get("feedback"),
                        timestamp=msg["timestamp"],
                    )
                )
                session.commit()
            return
        with self._connect_sqlite() as conn:
            conn.execute(
                "INSERT OR REPLACE INTO chat_history (id, session_id, role, content, language_detected, safety_flag, citations_json, feedback, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    msg["id"], session_id, msg["role"], msg["content"],
                    msg.get("languageDetected", "en"), msg.get("safetyFlag", "normal"),
                    json.dumps(msg.get("citations", [])), msg.get("feedback"), msg["timestamp"],
                ),
            )
            conn.commit()

    def update_chat_feedback(self, msg_id: str, feedback: Optional[str]) -> bool:
        if self.use_postgres:
            Chat = self._pg_models["chat"]
            with self._SessionLocal() as session:
                row = session.query(Chat).filter(Chat.id == msg_id).first()
                if not row:
                    return False
                row.feedback = feedback
                session.commit()
                return True
        with self._connect_sqlite() as conn:
            cur = conn.execute("UPDATE chat_history SET feedback = ? WHERE id = ?", (feedback, msg_id))
            conn.commit()
            return cur.rowcount > 0

    def get_chat_history(self, session_id: str = "default") -> List[Dict[str, Any]]:
        if self.use_postgres:
            Chat = self._pg_models["chat"]
            with self._SessionLocal() as session:
                rows = session.query(Chat).filter(Chat.session_id == session_id).order_by(Chat.timestamp.asc()).all()
                return [
                    {
                        "id": r.id, "role": r.role, "content": r.content,
                        "languageDetected": r.language_detected, "safetyFlag": r.safety_flag,
                        "citations": json.loads(r.citations_json or "[]"),
                        "feedback": r.feedback, "timestamp": r.timestamp,
                    }
                    for r in rows
                ]
        with self._connect_sqlite() as conn:
            rows = conn.execute(
                "SELECT * FROM chat_history WHERE session_id = ? ORDER BY timestamp ASC",
                (session_id,),
            ).fetchall()
            return [
                {
                    "id": r["id"], "role": r["role"], "content": r["content"],
                    "languageDetected": r["language_detected"], "safetyFlag": r["safety_flag"],
                    "citations": json.loads(r["citations_json"] or "[]"),
                    "feedback": r["feedback"], "timestamp": r["timestamp"],
                }
                for r in rows
            ]

    # --- Preventive Reminders ---
    def list_reminders(self) -> List[Dict[str, Any]]:
        if self.use_postgres:
            Rem = self._pg_models["reminder"]
            with self._SessionLocal() as session:
                rows = session.query(Rem).all()
                return [
                    {
                        "id": r.id, "title": r.title, "category": r.category,
                        "frequency": r.frequency, "notes": r.notes,
                        "nextDate": r.next_date, "enabled": bool(r.enabled),
                    }
                    for r in rows
                ]
        with self._connect_sqlite() as conn:
            rows = conn.execute("SELECT * FROM preventive_reminders").fetchall()
            return [
                {
                    "id": r["id"], "title": r["title"], "category": r["category"],
                    "frequency": r["frequency"], "notes": r["notes"],
                    "nextDate": r["next_date"], "enabled": bool(r["enabled"]),
                }
                for r in rows
            ]

    def insert_reminder(self, rem: Dict[str, Any]) -> Dict[str, Any]:
        if self.use_postgres:
            Rem = self._pg_models["reminder"]
            with self._SessionLocal() as session:
                session.add(
                    Rem(
                        id=rem["id"], title=rem["title"], category=rem["category"],
                        frequency=rem["frequency"], notes=rem["notes"],
                        next_date=rem["nextDate"], enabled=bool(rem["enabled"]),
                    )
                )
                session.commit()
            return rem
        with self._connect_sqlite() as conn:
            conn.execute(
                "INSERT INTO preventive_reminders VALUES (?, ?, ?, ?, ?, ?, ?)",
                (rem["id"], rem["title"], rem["category"], rem["frequency"], rem["notes"], rem["nextDate"], int(rem["enabled"])),
            )
            conn.commit()
        return rem

    def toggle_reminder(self, rem_id: str, enabled: bool) -> Optional[Dict[str, Any]]:
        if self.use_postgres:
            Rem = self._pg_models["reminder"]
            with self._SessionLocal() as session:
                row = session.query(Rem).filter(Rem.id == rem_id).first()
                if row:
                    row.enabled = enabled
                    session.commit()
        else:
            with self._connect_sqlite() as conn:
                conn.execute("UPDATE preventive_reminders SET enabled = ? WHERE id = ?", (int(enabled), rem_id))
                conn.commit()
        return next((r for r in self.list_reminders() if r["id"] == rem_id), None)

    def delete_reminder(self, rem_id: str) -> bool:
        if self.use_postgres:
            Rem = self._pg_models["reminder"]
            with self._SessionLocal() as session:
                deleted = session.query(Rem).filter(Rem.id == rem_id).delete()
                session.commit()
                return deleted > 0
        with self._connect_sqlite() as conn:
            cur = conn.execute("DELETE FROM preventive_reminders WHERE id = ?", (rem_id,))
            conn.commit()
            return cur.rowcount > 0


db_repo = DatabaseRepository()
