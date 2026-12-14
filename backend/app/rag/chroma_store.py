from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional
from ..config import settings
from ..data_loader import load_nfhs_data, GOVERNMENT_SCHEMES, AWARENESS_CARDS


@dataclass
class KnowledgeChunk:
    chunk_id: str
    doc_id: str
    title: str
    source: str
    text: str
    approved: bool = True


class ChromaKnowledgeStore:
    """
    Manages approved knowledge chunks in local persistent ChromaDB with OpenAI multilingual
    embeddings (text-embedding-3-small supporting Tamil & English) when OPENAI_API_KEY is
    configured, and falls back to an in-memory bilingual verified corpus index offline.
    Only chunks with approved=True are eligible for public RAG retrieval.
    """

    def __init__(self) -> None:
        self.chunks: List[KnowledgeChunk] = []
        self._chroma_client: Any = None
        self._collection: Any = None
        self._openai_client: Any = None
        self._init_clients_if_configured()
        self._seed_verified_corpus()
        self._sync_seeded_chunks_to_chroma()

    def _init_clients_if_configured(self) -> None:
        api_key = (settings.openai_api_key or "").strip()
        if api_key and not api_key.startswith("sk-replace"):
            try:
                from openai import OpenAI

                self._openai_client = OpenAI(api_key=api_key)
            except Exception:
                self._openai_client = None

        if settings.chroma_persist_dir:
            try:
                import chromadb

                persist_path = Path(settings.chroma_persist_dir)
                persist_path.mkdir(parents=True, exist_ok=True)
                client = chromadb.PersistentClient(path=str(persist_path))
                collection = client.get_or_create_collection(
                    name=settings.chroma_collection,
                    metadata={"hnsw:space": "cosine"},
                )
                self._chroma_client = client
                self._collection = collection
            except Exception:
                self._chroma_client = None
                self._collection = None

    def _embed_texts(self, texts: List[str]) -> Optional[List[List[float]]]:
        if not self._openai_client or not texts:
            return None
        try:
            resp = self._openai_client.embeddings.create(
                model=settings.embedding_model,
                input=texts,
            )
            return [item.embedding for item in resp.data]
        except Exception:
            return None

    def _upsert_chroma_chunks(self, chunks: List[KnowledgeChunk]) -> None:
        if not self._collection or not self._openai_client or not chunks:
            return
        vectors = self._embed_texts([c.text for c in chunks])
        if not vectors:
            return
        try:
            self._collection.upsert(
                ids=[c.chunk_id for c in chunks],
                embeddings=vectors,
                documents=[c.text for c in chunks],
                metadatas=[
                    {
                        "chunk_id": c.chunk_id,
                        "doc_id": c.doc_id,
                        "title": c.title,
                        "source": c.source,
                        "approved": c.approved,
                    }
                    for c in chunks
                ],
            )
        except Exception:
            pass

    def _sync_seeded_chunks_to_chroma(self) -> None:
        if not self._collection or not self._openai_client or not self.chunks:
            return
        try:
            existing_ids = set(self._collection.get(include=[]).get("ids", []))
            missing = [c for c in self.chunks if c.chunk_id not in existing_ids]
            if missing:
                self._upsert_chroma_chunks(missing)
        except Exception:
            pass

    def _seed_verified_corpus(self) -> None:
        nfhs = load_nfhs_data()
        for ind in nfhs.get("state_indicators", []):
            n5 = ind.get("nfhs5_2019_21") or {}
            n6 = ind.get("nfhs6_2023_24") or {}
            summary = (
                f"Tamil Nadu indicator: {ind['name']} ({ind['unit']}). "
                f"NFHS-4 (2015-16): {ind.get('nfhs4_2015_16')}. "
                f"NFHS-5 (2019-21) Total: {n5.get('total')} (Urban {n5.get('urban')}, Rural {n5.get('rural')}). "
                f"NFHS-6 (2023-24) Total: {n6.get('total')} (Urban {n6.get('urban')}, Rural {n6.get('rural')}). "
                f"Source: {ind.get('source_note', '')}"
            )
            self.chunks.append(
                KnowledgeChunk(
                    chunk_id=f"chunk-state-{ind['id']}",
                    doc_id="doc-nfhs6-tn",
                    title="NFHS-5 & NFHS-6 Tamil Nadu Key Indicators",
                    source="MoHFW & IIPS",
                    text=summary,
                    approved=True,
                )
            )

        for dist in nfhs.get("districts", []):
            if dist.get("data_available") and dist.get("nfhs5"):
                m = dist["nfhs5"]
                text = (
                    f"{dist['name']} District ({dist['region']} Tamil Nadu), NFHS-5 (2019-21): "
                    f"Women 15-49 anaemic {m['women_anaemic']}%, "
                    f"4+ ANC visits {m['anc4']}%, 1st trimester ANC {m['anc_1st_trimester']}%, "
                    f"IFA 100+ days {m['ifa_100']}%, Institutional births {m['institutional_births']}%, "
                    f"Caesarean deliveries {m['csection']}%, Menstrual hygiene (15-24) {m['menstrual_hygiene']}%, "
                    f"Cervical screening (30-49) {m['cervical_screening']}%, Breast screening {m['breast_screening']}%, "
                    f"Elevated blood sugar {m['blood_sugar_high']}%, Hypertension {m['hypertension']}%."
                )
            else:
                text = f"{dist['name']} District: {dist.get('note', 'Awaiting disaggregated data.')}"
            self.chunks.append(
                KnowledgeChunk(
                    chunk_id=f"chunk-dist-{dist['id']}",
                    doc_id="doc-nfhs5-tn-all",
                    title=f"NFHS-5 District Fact Sheet: {dist['name']}",
                    source="MoHFW & IIPS (2019-21 Compendium)",
                    text=text,
                    approved=True,
                )
            )

        for card in AWARENESS_CARDS:
            self.chunks.append(
                KnowledgeChunk(
                    chunk_id=f"chunk-aw-{card['id']}",
                    doc_id="doc-amb-guidelines",
                    title=card["title"],
                    source=card["source"],
                    text=f"{card['title']}: {card['summary']} {card['keyFact']}",
                    approved=True,
                )
            )

        for scheme in GOVERNMENT_SCHEMES:
            self.chunks.append(
                KnowledgeChunk(
                    chunk_id=f"chunk-scheme-{scheme['id']}",
                    doc_id="doc-tn-schemes-csv",
                    title=scheme["name"],
                    source=f"{scheme['level']} ({scheme['officialLink']})",
                    text=(
                        f"{scheme['name']} ({scheme['level']}): {scheme['description']} "
                        f"Eligibility: {'; '.join(scheme['eligibility'])}. "
                        f"Benefits: {'; '.join(scheme['benefits'])}."
                    ),
                    approved=True,
                )
            )

    def add_document_chunks(self, doc_id: str, title: str, source: str, texts: List[str], approved: bool = False) -> int:
        new_chunks = [
            KnowledgeChunk(
                chunk_id=f"chunk-{doc_id}-{i}",
                doc_id=doc_id,
                title=title,
                source=source,
                text=txt,
                approved=approved,
            )
            for i, txt in enumerate(texts)
        ]
        self.chunks.extend(new_chunks)
        self._upsert_chroma_chunks(new_chunks)
        return len(new_chunks)

    def set_document_approval(self, doc_id: str, approved: bool) -> None:
        updated: List[KnowledgeChunk] = []
        for c in self.chunks:
            if c.doc_id == doc_id:
                c.approved = approved
                updated.append(c)
        if updated:
            self._upsert_chroma_chunks(updated)

    def retrieve(self, query: str, top_k: int = 4, only_approved: bool = True) -> List[Dict[str, Any]]:
        # Try live ChromaDB vector search first when ChromaDB + OpenAI embeddings are configured
        if self._collection and self._openai_client:
            vectors = self._embed_texts([query])
            if vectors:
                try:
                    query_kwargs: Dict[str, Any] = {
                        "query_embeddings": vectors,
                        "n_results": top_k,
                        "include": ["documents", "metadatas", "distances"],
                    }
                    if only_approved:
                        query_kwargs["where"] = {"approved": True}

                    res = self._collection.query(**query_kwargs)
                    ids = (res.get("ids") or [[]])[0]
                    docs = (res.get("documents") or [[]])[0]
                    metas = (res.get("metadatas") or [[]])[0]
                    dists = (res.get("distances") or [[]])[0]
                    if ids:
                        results = []
                        for cid, doc, meta, dist in zip(ids, docs, metas, dists):
                            m = meta or {}
                            text = doc or ""
                            results.append(
                                {
                                    "chunk_id": m.get("chunk_id", cid),
                                    "doc_id": m.get("doc_id", ""),
                                    "title": m.get("title", ""),
                                    "source": m.get("source", ""),
                                    "snippet": text[:320],
                                    "full_text": text,
                                    "score": max(0.0, 1.0 - float(dist)) if dist is not None else 0.0,
                                }
                            )
                        return results
                except Exception:
                    pass

        # Deterministic bilingual local corpus fallback
        q_tokens = set(query.lower().replace("?", "").replace(",", "").split())
        tamil_aliases = {
            "இரத்த": "anaemic anaemia iron",
            "சோகை": "anaemic anaemia",
            "கர்ப்ப": "maternal antenatal anc pregnant",
            "மாதவிடாய்": "menstrual hygiene",
            "புற்றுநோய்": "cancer cervical breast screening",
            "திட்டம்": "scheme muthulakshmi pmmvy cmchis",
        }
        for tk, mapped in tamil_aliases.items():
            if tk in query:
                q_tokens.update(mapped.split())

        scored = []
        for chunk in self.chunks:
            if only_approved and not chunk.approved:
                continue
            text_lower = f"{chunk.title} {chunk.text}".lower()
            overlap = sum(1 for tok in q_tokens if len(tok) > 2 and tok in text_lower)
            if overlap > 0:
                scored.append((overlap, chunk))

        scored.sort(key=lambda item: item[0], reverse=True)
        return [
            {
                "chunk_id": c.chunk_id,
                "doc_id": c.doc_id,
                "title": c.title,
                "source": c.source,
                "snippet": c.text[:320],
                "full_text": c.text,
                "score": score,
            }
            for score, c in scored[:top_k]
        ]


knowledge_store = ChromaKnowledgeStore()
