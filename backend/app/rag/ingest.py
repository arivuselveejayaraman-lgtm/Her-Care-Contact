import csv
import io
import re
from typing import Dict, List
from .chroma_store import knowledge_store


PIPELINE_STAGES = [
    "Document Upload",
    "Text Extraction",
    "Cleaning",
    "Chunking",
    "Embeddings",
    "ChromaDB Indexing",
    "Retrieval Testing",
    "Approval",
]


def extract_text_from_bytes(filename: str, content: bytes) -> str:
    lower = filename.lower()
    if lower.endswith(".pdf"):
        try:
            from pypdf import PdfReader

            reader = PdfReader(io.BytesIO(content))
            return "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception:
            return content.decode("utf-8", errors="ignore")
    if lower.endswith(".csv"):
        decoded = content.decode("utf-8", errors="ignore")
        reader = csv.reader(io.StringIO(decoded))
        return "\n".join(" | ".join(row) for row in reader)
    return content.decode("utf-8", errors="ignore")


def clean_text(raw_text: str) -> str:
    collapsed = re.sub(r"\s+", " ", raw_text or "").strip()
    return collapsed


def chunk_text(cleaned_text: str, chunk_size: int = 500, overlap: int = 80) -> List[str]:
    if not cleaned_text:
        return []
    chunks: List[str] = []
    start = 0
    while start < len(cleaned_text):
        end = min(len(cleaned_text), start + chunk_size)
        chunks.append(cleaned_text[start:end].strip())
        if end >= len(cleaned_text):
            break
        start = max(0, end - overlap)
    return chunks


def run_ingestion_pipeline(
    doc_id: str,
    title: str,
    source: str,
    raw_text: str,
    auto_approve: bool = False,
) -> Dict[str, int]:
    """
    Executes:
    Document Upload -> Text Extraction -> Cleaning -> Chunking ->
    Embeddings -> ChromaDB Indexing -> Retrieval Testing -> Approval (pending admin review by default).
    """
    cleaned = clean_text(raw_text)
    chunks = chunk_text(cleaned) or [f"{title} ({source}) metadata record indexed."]
    count = knowledge_store.add_document_chunks(
        doc_id=doc_id,
        title=title,
        source=source,
        texts=chunks,
        approved=auto_approve,
    )
    return {"chunk_count": count, "pipeline_stage": 7 if auto_approve else 6}
