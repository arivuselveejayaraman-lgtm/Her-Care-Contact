import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.data_loader import load_nfhs_data, GOVERNMENT_SCHEMES, HEALTHCARE_FACILITIES


class TestVerifiedDataIntegrity(unittest.TestCase):
    def test_nfhs_state_and_districts_loaded(self):
        data = load_nfhs_data()
        self.assertEqual(len(data["state_indicators"]), 24)
        self.assertEqual(len(data["districts"]), 38)
        available = [d for d in data["districts"] if d["data_available"]]
        awaiting = [d for d in data["districts"] if not d["data_available"]]
        self.assertEqual(len(available), 32)
        self.assertEqual(len(awaiting), 6)

    def test_verified_state_figures_match_nfhs_sheets(self):
        data = load_nfhs_data()
        by_id = {ind["id"]: ind for ind in data["state_indicators"]}
        self.assertEqual(by_id["women_anaemia_all"]["nfhs5_2019_21"]["total"], 53.4)
        self.assertEqual(by_id["menstrual_hygiene"]["nfhs6_2023_24"]["total"], 97.7)
        self.assertEqual(by_id["institutional_births"]["nfhs6_2023_24"]["total"], 99.7)
        self.assertEqual(by_id["cervical_cancer_screening"]["nfhs5_2019_21"]["total"], 9.8)

    def test_schemes_and_facilities_non_empty(self):
        self.assertGreaterEqual(len(GOVERNMENT_SCHEMES), 6)
        self.assertGreaterEqual(len(HEALTHCARE_FACILITIES), 10)


if __name__ == "__main__":
    unittest.main()
