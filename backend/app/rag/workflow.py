import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Literal, TypedDict
from ..config import settings
from .chroma_store import knowledge_store


class GraphState(TypedDict, total=False):
    query: str
    language: Literal["en", "ta", "ta-en"]
    intent: str
    safety_flag: Literal["normal", "urgent_escalation", "insufficient_evidence"]
    blocked_medical_request: bool
    transformed_query: str
    retrieved_docs: List[Dict[str, Any]]
    draft_answer: str
    citations: List[Dict[str, str]]
    final_response: Dict[str, Any]


EMERGENCY_TERMS = [
    "heavy bleeding",
    "chest pain",
    "unconscious",
    "seizure",
    "convulsion",
    "suicide",
    "self harm",
    "severe abdominal pain",
    "fainting",
    "can't breathe",
    "breathless",
    "அதிக இரத்தப்போக்கு",
    "நெஞ்சு வலி",
]

MEDICAL_PRESCRIBE_OR_DIAGNOSE = [
    "prescribe",
    "dosage",
    "which tablet",
    "diagnose me",
    "do i have cancer",
    "confirm my diagnosis",
]


def language_detection_node(state: GraphState) -> GraphState:
    query = state["query"]
    has_tamil = bool(re.search(r"[\u0B80-\u0BFF]", query))
    has_latin = bool(re.search(r"[a-zA-Z]{3,}", query))
    if has_tamil and has_latin:
        lang: Literal["en", "ta", "ta-en"] = "ta-en"
    elif has_tamil:
        lang = "ta"
    else:
        lang = "en"
    return {**state, "language": lang}


def intent_classification_node(state: GraphState) -> GraphState:
    q = state["query"].lower()
    if any(k in q for k in ["scheme", "muthulakshmi", "pmmvy", "cmchis", "jssk", "insurance", "picme"]):
        intent = "government_scheme"
    elif any(k in q for k in ["hospital", "clinic", "phc", "facility", "near", "pincode"]):
        intent = "facility_lookup"
    elif any(k in q for k in ["district", "nfhs", "rate", "percentage", "compare", "statistics", "data"]):
        intent = "epidemiological_data"
    else:
        intent = "health_awareness"
    return {**state, "intent": intent}


def safety_classification_node(state: GraphState) -> GraphState:
    q = state["query"].lower()
    if any(term in q for term in EMERGENCY_TERMS):
        return {**state, "safety_flag": "urgent_escalation", "blocked_medical_request": False}
    if any(term in q for term in MEDICAL_PRESCRIBE_OR_DIAGNOSE):
        return {**state, "safety_flag": "normal", "blocked_medical_request": True}
    return {**state, "safety_flag": "normal", "blocked_medical_request": False}


def query_transformation_node(state: GraphState) -> GraphState:
    q = state["query"].strip()
    return {**state, "transformed_query": q}


def rag_retrieval_node(state: GraphState) -> GraphState:
    if state.get("safety_flag") == "urgent_escalation" or state.get("blocked_medical_request"):
        return {**state, "retrieved_docs": []}
    docs = knowledge_store.retrieve(state.get("transformed_query", state["query"]), top_k=4, only_approved=True)
    return {**state, "retrieved_docs": docs}


def answer_generation_node(state: GraphState) -> GraphState:
    if state.get("safety_flag") == "urgent_escalation":
        return {
            **state,
            "draft_answer": (
                "URGENT SAFETY NOTICE: The symptoms you described may require immediate medical evaluation.\n\n"
                "• Call Tamil Nadu Emergency Ambulance 108 or Maternal Helpline 102 immediately, or go to the nearest Government Hospital Emergency / Labour Casualty.\n"
                "• For acute emotional distress, call Tele-MANAS at 14416 (24/7 toll-free).\n\n"
                "HER-CARE AI provides awareness information only and cannot assess emergencies or replace a clinician."
            ),
            "citations": [
                {
                    "title": "Emergency Obstetric & Helpline Escalation Protocol",
                    "source": "National Health Mission (NHM) Tamil Nadu / 108 EMRI",
                    "snippet": "Immediate referral to 108 emergency services for acute danger signs.",
                }
            ],
        }

    if state.get("blocked_medical_request"):
        return {
            **state,
            "draft_answer": (
                "I cannot diagnose medical conditions or prescribe medications or dosages. "
                "Please consult a qualified physician or obstetrician/gynaecologist for clinical evaluation.\n\n"
                "I can share verified awareness guidance, Tamil Nadu NFHS indicators, government scheme eligibility, "
                "or public hospital options."
            ),
            "citations": [
                {
                    "title": "HER-CARE Clinical Safety Governance Policy",
                    "source": "HER-CARE CONNECT Safety Guardrails",
                    "snippet": "Non-diagnostic awareness and referral support only.",
                }
            ],
        }

    docs = state.get("retrieved_docs", [])
    if not docs:
        return {
            **state,
            "safety_flag": "insufficient_evidence",
            "draft_answer": (
                "I do not have sufficient approved evidence in the current knowledge base to answer that query reliably. "
                "Try asking about Tamil Nadu NFHS-5/6 women's health indicators, anaemia, maternal care, preventive cancer screening, "
                "or verified schemes like MRMBS, PMMVY, CMCHIS, and JSSK."
            ),
            "citations": [
                {
                    "title": "Approved Knowledge Base Scope Notice",
                    "source": "HER-CARE CONNECT RAG Guardrail",
                    "snippet": "Only administrator-approved resources are used for public answers.",
                }
            ],
        }

    # Optional live OpenAI generation when a real OPENAI_API_KEY is configured
    api_key = (settings.openai_api_key or "").strip()
    if api_key and not api_key.startswith("sk-replace"):
        try:
            from openai import OpenAI

            client = OpenAI(api_key=api_key)
            context = "\n\n".join(f"[{d['title']} | {d['source']}]\n{d['full_text']}" for d in docs)
            system_prompt = (
                "You are HER-CARE AI Assistant for Tamil Nadu women's healthcare awareness. "
                "Answer ONLY using the provided verified context. Never diagnose diseases or prescribe medicines. "
                "Use simple, clear language and cite sources. Reply in the user's language (English, Tamil, or mixed)."
            )
            completion = client.chat.completions.create(
                model=settings.openai_model,
                temperature=0.1,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {state['query']}"},
                ],
            )
            answer_text = completion.choices[0].message.content or ""
            if answer_text.strip():
                return {
                    **state,
                    "draft_answer": answer_text.strip(),
                    "citations": [
                        {"title": d["title"], "source": d["source"], "snippet": d["snippet"]}
                        for d in docs[:3]
                    ],
                }
        except Exception:
            pass

    # Deterministic grounded synthesis from retrieved approved chunks
    bullets = "\n".join(f"• {d['full_text']}" for d in docs[:3])
    answer = (
        "Here is verified information from our approved Tamil Nadu women's health knowledge base:\n\n"
        f"{bullets}\n\n"
        "Note: Evidence-based health information only — not a medical diagnosis."
    )
    citations = [
        {"title": d["title"], "source": d["source"], "snippet": d["snippet"]}
        for d in docs[:3]
    ]
    return {**state, "draft_answer": answer, "citations": citations}


def citation_verification_node(state: GraphState) -> GraphState:
    citations = state.get("citations") or []
    if not citations:
        return {
            **state,
            "safety_flag": "insufficient_evidence",
            "draft_answer": "Evidence check failed: no verified citation attached. Please consult an approved guideline or clinician.",
            "citations": [
                {
                    "title": "Citation Verification Guardrail",
                    "source": "HER-CARE CONNECT",
                    "snippet": "All public answers require at least one verified citation.",
                }
            ],
        }
    return state


def response_node(state: GraphState) -> GraphState:
    payload = {
        "id": f"msg-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "role": "assistant",
        "content": state.get("draft_answer", ""),
        "languageDetected": state.get("language", "en"),
        "safetyFlag": state.get("safety_flag", "normal"),
        "citations": state.get("citations", []),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "feedback": None,
    }
    return {**state, "final_response": payload}


def run_hercare_rag_workflow(query: str) -> Dict[str, Any]:
    """
    Runs the 8-node LangGraph workflow using StateGraph when langgraph is installed,
    and executes the exact same 8 nodes sequentially otherwise.
    """
    initial_state: GraphState = {"query": query}
    try:
        from langgraph.graph import END, StateGraph

        builder = StateGraph(GraphState)
        builder.add_node("language_detection", language_detection_node)
        builder.add_node("intent_classification", intent_classification_node)
        builder.add_node("safety_classification", safety_classification_node)
        builder.add_node("query_transformation", query_transformation_node)
        builder.add_node("rag_retrieval", rag_retrieval_node)
        builder.add_node("answer_generation", answer_generation_node)
        builder.add_node("citation_verification", citation_verification_node)
        builder.add_node("response", response_node)

        builder.set_entry_point("language_detection")
        builder.add_edge("language_detection", "intent_classification")
        builder.add_edge("intent_classification", "safety_classification")
        builder.add_edge("safety_classification", "query_transformation")
        builder.add_edge("query_transformation", "rag_retrieval")
        builder.add_edge("rag_retrieval", "answer_generation")
        builder.add_edge("answer_generation", "citation_verification")
        builder.add_edge("citation_verification", "response")
        builder.add_edge("response", END)

        compiled = builder.compile()
        result = compiled.invoke(initial_state)
        return result["final_response"]
    except ImportError:
        state = language_detection_node(initial_state)
        state = intent_classification_node(state)
        state = safety_classification_node(state)
        state = query_transformation_node(state)
        state = rag_retrieval_node(state)
        state = answer_generation_node(state)
        state = citation_verification_node(state)
        state = response_node(state)
        return state["final_response"]
