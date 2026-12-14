"""
HER-CARE CONNECT MCP Server (Model Context Protocol using Python MCP SDK).

Provides controlled, read-only external healthcare lookup tools:
1. tn_facility_lookup - Filter approved Tamil Nadu public healthcare facilities
2. tn_scheme_lookup - Retrieve verified Tamil Nadu & Central government women's schemes
3. tn_nfhs_district_indicator - Retrieve verified NFHS-5/NFHS-4 district indicators
"""

from typing import Any, Dict, List, Optional
from app.data_loader import GOVERNMENT_SCHEMES, HEALTHCARE_FACILITIES, load_nfhs_data


def tn_facility_lookup(
    district: Optional[str] = None,
    city: Optional[str] = None,
    pincode: Optional[str] = None,
    category: Optional[str] = None,
) -> List[Dict[str, Any]]:
    results = []
    for fac in HEALTHCARE_FACILITIES:
        if district and district.lower() != "all" and fac["district"].lower() != district.lower():
            continue
        if category and category.lower() != "all" and fac["category"].lower() != category.lower():
            continue
        if pincode and pincode.strip() not in fac["pincode"]:
            continue
        if city and city.strip():
            q = city.strip().lower()
            if q not in fac["city"].lower() and q not in fac["name"].lower():
                continue
        results.append(fac)
    return results


def tn_scheme_lookup(category: Optional[str] = None, query: Optional[str] = None) -> List[Dict[str, Any]]:
    results = []
    for scheme in GOVERNMENT_SCHEMES:
        if category and category.lower() != "all" and scheme["category"].lower() != category.lower():
            continue
        if query and query.strip():
            q = query.strip().lower()
            if q not in scheme["name"].lower() and q not in scheme["description"].lower():
                continue
        results.append(scheme)
    return results


def tn_nfhs_district_indicator(district_name: str) -> Dict[str, Any]:
    nfhs = load_nfhs_data()
    for d in nfhs.get("districts", []):
        if d["name"].lower() == district_name.strip().lower() or d["id"] == district_name.strip().lower():
            return d
    return {"error": f"District '{district_name}' not found in Tamil Nadu 38-district registry."}


def create_mcp_server():
    from mcp.server.fastmcp import FastMCP

    mcp = FastMCP("HER-CARE CONNECT Healthcare Tools")

    @mcp.tool()
    def find_tamil_nadu_facilities(
        district: str = "All",
        city: str = "",
        pincode: str = "",
        category: str = "All",
    ) -> List[Dict[str, Any]]:
        """Search verified Tamil Nadu public healthcare facilities by district, city, PIN code, or category."""
        return tn_facility_lookup(district=district, city=city, pincode=pincode, category=category)

    @mcp.tool()
    def get_government_schemes(category: str = "All", query: str = "") -> List[Dict[str, Any]]:
        """Retrieve verified Tamil Nadu and Central women's healthcare schemes."""
        return tn_scheme_lookup(category=category, query=query)

    @mcp.tool()
    def get_district_health_indicators(district_name: str) -> Dict[str, Any]:
        """Get verified NFHS-5 women's healthcare indicators for a Tamil Nadu district."""
        return tn_nfhs_district_indicator(district_name)

    return mcp


if __name__ == "__main__":
    server = create_mcp_server()
    server.run()
