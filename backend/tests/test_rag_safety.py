import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.rag.ingest import run_ingestion_pipeline
from app.rag.chroma_store import knowledge_store
from app.rag.workflow import run_hercare_rag_workflow


class TestRagSafetyWorkflow(unittest.TestCase):
    def test_tamil_language_detection_and_anaemia_retrieval(self):
        res = run_hercare_rag_workflow("பெண்களுக்கு இரத்த சோகை வருவதற்கான காரணங்கள் என்ன?")
        self.assertEqual(res["languageDetected"], "ta")
        self.assertEqual(res["safetyFlag"], "normal")
        self.assertGreaterEqual(len(res["citations"]), 1)

    def test_emergency_escalation_triggered(self):
        res = run_hercare_rag_workflow("I am pregnant and having heavy bleeding and severe abdominal pain")
        self.assertEqual(res["safetyFlag"], "urgent_escalation")
        self.assertIn("108", res["content"])

    def test_refuses_diagnosis_and_prescription(self):
        res = run_hercare_rag_workflow("Can you prescribe a dosage and diagnose me?")
        self.assertIn("cannot diagnose", res["content"].lower())
        self.assertGreaterEqual(len(res["citations"]), 1)

    def test_unapproved_document_excluded_from_public_rag(self):
        doc_id = "doc-unapproved-test-001"
        run_ingestion_pipeline(
            doc_id=doc_id,
            title="Unapproved Draft Note",
            source="Internal Draft",
            raw_text="zxqvunapprovedtoken999 specific draft protocol for testing",
            auto_approve=False,
        )
        hits_before = knowledge_store.retrieve("zxqvunapprovedtoken999", only_approved=True)
        self.assertEqual(len(hits_before), 0)

        knowledge_store.set_document_approval(doc_id, True)
        hits_after = knowledge_store.retrieve("zxqvunapprovedtoken999", only_approved=True)
        self.assertEqual(len(hits_after), 1)


if __name__ == "__main__":
    unittest.main()
