import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.mcp_client import mcp_client


class TestMcpHealthcareTools(unittest.TestCase):
    def test_facility_lookup_by_district_and_pincode(self):
        chennai = mcp_client.search_facilities(district="Chennai")
        self.assertGreaterEqual(len(chennai), 2)
        egmore = mcp_client.search_facilities(pincode="600008")
        self.assertEqual(len(egmore), 1)
        self.assertIn("IOG", egmore[0]["name"])

    def test_scheme_lookup_by_category(self):
        maternal = mcp_client.search_schemes(category="Maternal")
        self.assertGreaterEqual(len(maternal), 3)

    def test_district_indicator_lookup(self):
        ariyalur = mcp_client.get_district_stats("Ariyalur")
        self.assertTrue(ariyalur["data_available"])
        self.assertEqual(ariyalur["nfhs5"]["women_anaemic"], 62.4)

        chengalpattu = mcp_client.get_district_stats("Chengalpattu")
        self.assertFalse(chengalpattu["data_available"])


if __name__ == "__main__":
    unittest.main()
