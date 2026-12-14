from typing import Any, Dict, List, Optional
from mcp_server.server import tn_facility_lookup, tn_nfhs_district_indicator, tn_scheme_lookup


class MCPHealthcareClient:
    """Controlled gateway invoking approved MCP healthcare lookup tools."""

    def search_facilities(
        self,
        district: Optional[str] = None,
        city: Optional[str] = None,
        pincode: Optional[str] = None,
        category: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        return tn_facility_lookup(district=district, city=city, pincode=pincode, category=category)

    def search_schemes(self, category: Optional[str] = None, query: Optional[str] = None) -> List[Dict[str, Any]]:
        return tn_scheme_lookup(category=category, query=query)

    def get_district_stats(self, district_name: str) -> Dict[str, Any]:
        return tn_nfhs_district_indicator(district_name)


mcp_client = MCPHealthcareClient()
