import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import config
from app.db import DatabaseRepository
from app.rag.ingest import chunk_text, clean_text, extract_text_from_bytes


class TestDatabaseAndIngestion(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.orig_db_url = config.settings.database_url
        config.settings.database_url = f"sqlite:///{Path(self.tmp_dir.name) / 'test_hercare.db'}"
        self.repo = DatabaseRepository()

    def tearDown(self):
        config.settings.database_url = self.orig_db_url
        self.tmp_dir.cleanup()

    def test_seeded_documents_and_approval_flow(self):
        docs = self.repo.list_documents()
        self.assertGreaterEqual(len(docs), 5)

        new_doc = {
            "id": "doc-test-01",
            "title": "Test Maternal Protocol",
            "filename": "test_maternal.pdf",
            "category": "Maternal Health",
            "fileType": "PDF",
            "source": "MoHFW",
            "publicationDate": "2026-12-01",
            "lastVerifiedDate": "2026-12-14",
            "status": "Pending Review",
            "pipelineStage": 6,
            "chunkCount": 12,
            "uploadedBy": "Tester",
        }
        self.repo.insert_document(new_doc)
        updated = self.repo.update_document_status("doc-test-01", "Approved", 7, "2026-12-14")
        self.assertIsNotNone(updated)
        self.assertEqual(updated["status"], "Approved")
        self.assertEqual(updated["pipelineStage"], 7)

    def test_chat_history_and_feedback(self):
        self.repo.save_chat_message(
            {
                "id": "msg-test-1",
                "role": "assistant",
                "content": "Verified anaemia guidance.",
                "languageDetected": "en",
                "safetyFlag": "normal",
                "citations": [{"title": "NFHS-5", "source": "MoHFW", "snippet": "53.4%"}],
                "timestamp": "2026-12-14T10:00:00Z",
            },
            session_id="sess-test",
        )
        ok = self.repo.update_chat_feedback("msg-test-1", "up")
        self.assertTrue(ok)
        history = self.repo.get_chat_history("sess-test")
        self.assertEqual(len(history), 1)
        self.assertEqual(history[0]["feedback"], "up")

    def test_reminders_crud(self):
        initial = self.repo.list_reminders()
        self.assertGreaterEqual(len(initial), 3)

        created = self.repo.insert_reminder(
            {
                "id": "rem-test-1",
                "title": "Test Screening Reminder",
                "category": "Preventive Screening",
                "frequency": "Yearly",
                "notes": "Ask PHC clinician",
                "nextDate": "2027-04-01",
                "enabled": True,
            }
        )
        self.assertEqual(created["id"], "rem-test-1")
        toggled = self.repo.toggle_reminder("rem-test-1", False)
        self.assertFalse(toggled["enabled"])
        self.assertTrue(self.repo.delete_reminder("rem-test-1"))

    def test_text_extraction_and_chunking(self):
        csv_bytes = b"District,Anaemia\nChennai,50.3\nAriyalur,62.4\n"
        extracted = extract_text_from_bytes("tn.csv", csv_bytes)
        self.assertIn("Chennai | 50.3", extracted)
        cleaned = clean_text("  Hello   Tamil   Nadu  \n\n Women's Health ")
        self.assertEqual(cleaned, "Hello Tamil Nadu Women's Health")
        chunks = chunk_text("word " * 200, chunk_size=120, overlap=20)
        self.assertGreater(len(chunks), 3)


if __name__ == "__main__":
    unittest.main()
