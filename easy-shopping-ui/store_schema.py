"""
store_schema.py — Canonical schema definition for offline retail stores (Pune-first).

This schema governs both the DeepSeek extraction prompt and the Elasticsearch
index mapping for store_master.
"""

from __future__ import annotations

# ---------------------------------------------------------------------------
# Canonical JSON structure for a physical retail store
# ---------------------------------------------------------------------------
STORE_SCHEMA: dict = {
    "store_id": "string",              # unique slug e.g. "jaihind-retail-phoenix"
    "display_name": "string",          # customer-facing name e.g. "Jaihind Retail"
    "brand_name": "string",            # parent brand / chain name
    "store_type": "string",            # "standalone" | "mall"
    "mall_id": "string or null",       # reference to mall entity, null if standalone
    "locality": "string",              # always "Pune" for this deployment
    "geo_coordinates": {
        "lat": 0.0,                    # WGS 84 latitude
        "lng": 0.0,                    # WGS 84 longitude
    },
    "floor_label": "string or null",   # e.g. "Ground Floor", "Level 1"
    "unit_label": "string or null",    # e.g. "F-17", "UG-05"
}

# ---------------------------------------------------------------------------
# Strict field list used when prompting DeepSeek (keeps prompts tight)
# ---------------------------------------------------------------------------
STORE_FIELD_NAMES = list(STORE_SCHEMA.keys())

# ---------------------------------------------------------------------------
# Elasticsearch index mapping (explicit types for geo_point, keyword, text)
# ---------------------------------------------------------------------------
STORE_ES_MAPPING: dict = {
    "properties": {
        "store_id":       {"type": "keyword"},
        "display_name":   {"type": "text", "fields": {"keyword": {"type": "keyword"}}},
        "brand_name":     {"type": "text", "fields": {"keyword": {"type": "keyword"}}},
        "store_type":     {"type": "keyword"},
        "mall_id":        {"type": "keyword"},
        "locality":       {"type": "keyword"},
        "geo_coordinates": {"type": "geo_point"},
        "floor_label":    {"type": "keyword"},
        "unit_label":     {"type": "keyword"},
    }
}

# ---------------------------------------------------------------------------
# Describe the canonical fields in natural language (for LLM system prompts)
# ---------------------------------------------------------------------------
STORE_SCHEMA_DESCRIPTION = """
- store_id: A unique machine-readable slug derived from display_name and location
  (e.g., "jaihind-retail-viman-nagar"). Lowercase, hyphen-separated.
- display_name: The exact name of the store as shown to customers.
- brand_name: Parent brand or chain. For standalone stores this matches display_name.
- store_type: Either "standalone" for a street-side shop or "mall" for a unit
  inside a shopping mall.
- mall_id: If store_type is "mall", generate a slug from the mall name
  (e.g., "phoenix-marketcity-viman-nagar"). If standalone, set to null.
- locality: Always set to "Pune". This pipeline only covers Pune retail.
- geo_coordinates: Object with "lat" and "lng" as floats. If unknown set both to 0.0.
- floor_label: Floor descriptor if known, e.g. "Ground Floor", "First Floor".
- unit_label: Shop/unit number if available, e.g. "F-17".
""".strip()