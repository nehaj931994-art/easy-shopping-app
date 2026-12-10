"""
store_worker.py — Store discovery & entity resolution pipeline (SQLite edition).

Flow:
1. Accept unstructured store location text (e.g., "Jaihind Retail at Phoenix
     Marketcity, Viman Nagar, Pune").
2. Call DeepSeek with a strict system prompt that enforces:
   - Pune-only retail clothing / apparel stores
   - Explicit negative filtering: reject mills, factories, warehouses,
     industrial units, wholesale depots, and non-retail entities.
3. Save the resolved JSON document into SQLite database `stores_master.db`.

Configuration via environment variables:
  DEEPSEEK_API_KEY — DeepSeek API key
  DB_PATH          — SQLite database path (default: stores_master.db)
"""

from __future__ import annotations

import json
import logging
import os
import sqlite3
from typing import Any

from openai import OpenAI

from store_schema import (
    STORE_SCHEMA,
    STORE_FIELD_NAMES,
    STORE_SCHEMA_DESCRIPTION,
)

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
DB_PATH = os.getenv("DB_PATH", "stores_master.db")

# ---------------------------------------------------------------------------
# DeepSeek client
# ---------------------------------------------------------------------------
deepseek_client = OpenAI(
    api_key=DEEPSEEK_API_KEY,
    base_url="https://api.deepseek.com",
)

# ---------------------------------------------------------------------------
# Strict system prompt — Pune retail clothing ONLY
# ---------------------------------------------------------------------------
SYSTEM_PROMPT = f"""
You are a store entity resolution engine for a shopping assistant platform that
operates EXCLUSIVELY in Pune, India.  Your job is to extract structured store
information from raw location descriptions.

CRITICAL RULES — follow these exactly:

1.  GEOGRAPHIC SCOPE
  - locality MUST ALWAYS be set to "Pune".  If the text mentions a different
      city, return an empty JSON object `{{}}`.
  - The store must be a physical brick-and-mortar location accessible to
      walk-in customers in Pune.

2.  CATEGORY SCOPE — clothing / apparel / fashion retail ONLY
  - ACCEPT: clothing stores, apparel showrooms, fashion boutiques, garment
      retailers, textile showrooms, branded fashion outlets.
  - Examples of VALID stores: "Jaihind Retail", "Zudio", "Pantaloons",
      "Westside", "Max Fashion", "Trends", "Raymond", "Fabindia",
      "Ethnicity", "Siyaram's".

3.  NEGATIVE FILTERING — you MUST reject these industrial / non-retail entities
  - Mills, spinning mills, textile mills, weaving mills, processing mills,
      dyeing mills.
  - Factories, manufacturing units, production plants, workshops.
  - Warehouses, godowns, storage facilities, distribution centres.
  - Wholesale dealers, wholesale markets, B2B suppliers.
  - Raw material suppliers, yarn traders, fabric jobbers.
  - Industrial estates, industrial parks, MIDC areas.
  - Offices, corporate headquarters (unless a showroom is explicitly present).

    If the text describes an industrial entity listed above, return an empty
    JSON object `{{}}`.

4.  OUTPUT FORMAT
    You must output valid JSON matching this EXACT structure:
    {json.dumps(STORE_SCHEMA, indent=2)}

    Field descriptions:
    {STORE_SCHEMA_DESCRIPTION}

    If the input does not qualify as a valid Pune retail clothing store (per
    rules 1-3 above), return exactly: `{{}}`

Return ONLY valid JSON — no markdown, no explanation, no surrounding text.
""".strip()


# ---------------------------------------------------------------------------
# SQLite database layer
# ---------------------------------------------------------------------------
def init_db(db_path: str = DB_PATH) -> None:
    """
    Create the stores table if it does not already exist.
    All canonical fields are stored as columns; a raw_json TEXT column
    preserves the full resolved payload for future schema evolution.
    """
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS stores (
            store_id        TEXT PRIMARY KEY,
            display_name    TEXT,
            brand_name      TEXT,
            store_type      TEXT,
            mall_id         TEXT,
            locality        TEXT,
            geo_lat         REAL,
            geo_lng         REAL,
            floor_label     TEXT,
            unit_label      TEXT,
            raw_json        TEXT,
            ingested_at     TEXT DEFAULT (datetime('now'))
        )
    """)
    conn.commit()
    conn.close()
    logger.info("SQLite database initialised at %s", db_path)


def save_store(store_doc: dict[str, Any], db_path: str = DB_PATH) -> bool:
    """
    Insert or replace a resolved store document into the SQLite database.

    Returns True on success, False on failure.
    """
    store_id = store_doc.get("store_id")
    if not store_id:
        logger.warning("Cannot save store — missing store_id")
        return False

    geo = store_doc.get("geo_coordinates") or {}
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT OR REPLACE INTO stores
                (store_id, display_name, brand_name, store_type, mall_id,
                 locality, geo_lat, geo_lng, floor_label, unit_label, raw_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                store_id,
                store_doc.get("display_name"),
                store_doc.get("brand_name"),
                store_doc.get("store_type"),
                store_doc.get("mall_id"),
                store_doc.get("locality"),
                geo.get("lat", 0.0),
                geo.get("lng", 0.0),
                store_doc.get("floor_label"),
                store_doc.get("unit_label"),
                json.dumps(store_doc, ensure_ascii=False),
            ),
        )
        conn.commit()
        conn.close()
        logger.info("Saved store '%s' to SQLite", store_id)
        return True
    except Exception as exc:
        logger.exception("SQLite save failed for store '%s'", store_id)
        return False


# ---------------------------------------------------------------------------
# Core extraction function
# ---------------------------------------------------------------------------
def parse_and_resolve_store(raw_text: str) -> dict[str, Any] | None:
    """
    Extract structured store details from raw text using DeepSeek.

    Parameters
    ----------
    raw_text : str
        Unstructured description of a store location.

    Returns
    -------
    dict or None
        The resolved store document (matching STORE_SCHEMA), or None if the
        text was rejected by negative filtering or describes a non-Pune /
        non-clothing entity.
    """
    logger.info("Resolving store from raw text …")

    try:
        response = deepseek_client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": raw_text},
            ],
            response_format={"type": "json_object"},
            temperature=0.0,  # deterministic for entity resolution
        )
        raw_json = response.choices[0].message.content
        result = json.loads(raw_json)
    except Exception as exc:
        logger.exception("DeepSeek extraction failed")
        return None

    # Empty object → rejected by negative filtering or scope rules
    if not result:
        logger.warning("Store REJECTED by negative filter or out-of-scope")
        return None

    # Basic structural validation — ensure all expected keys are present
    missing = [k for k in STORE_FIELD_NAMES if k not in result]
    if missing:
        logger.warning("Resolved store missing fields: %s", missing)
        for key in missing:
            result[key] = STORE_SCHEMA.get(key, None)

    # Force locality to Pune (belt-and-suspenders)
    result["locality"] = "Pune"

    logger.info("Resolved store: %s", json.dumps(result, indent=2))
    return result


# ---------------------------------------------------------------------------
# Negative fixtures for testing
# ---------------------------------------------------------------------------
NEGATIVE_FIXTURES = [
    (
        "Textile mill",
        "Krishna Textile Mills, Plot 42, MIDC Bhosari, Pune — manufacturer of cotton yarn.",
    ),
    (
        "Warehouse",
        "ABC Garments Warehouse, godown no. 8, Hadapsar Industrial Estate, Pune. "
        "Wholesale distribution only, not open to the public.",
    ),
    (
        "Non-Pune location",
        "Jaihind Retail clothing store at Linking Road, Bandra West, Mumbai.",
    ),
    (
        "Factory",
        "Shree Laxmi Spinning Mills, Pune-Satara Road, Pune. Manufacturing unit.",
    ),
    (
        "Office",
        "Aditya Birla Fashion corporate office, Tower 2, Magarpatta City, Pune.",
    ),
]


# ---------------------------------------------------------------------------
# Standalone test / demo
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print("=" * 72)
    print("  Easy Shopping Assistant — Store Discovery & Entity Resolution")
    print("  Backend: SQLite (stores_master.db)")
    print("=" * 72)

    init_db(DB_PATH)

    # ------ Positive sample -------------------------------------------------
    positive_text = (
        "Jaihind Retail clothing store located at Ground Floor, "
        "Phoenix Marketcity, Viman Nagar, Pune"
    )

    print("\n▶ Positive test")
    print(f"  INPUT : {positive_text}")
    store = parse_and_resolve_store(positive_text)

    if store:
        print(f"  ✅ RESOLVED: {json.dumps(store, indent=4)}")
        saved = save_store(store, DB_PATH)
        if saved:
            print(f"  📌 Saved to '{DB_PATH}' — table: stores")
        else:
            print("  ⚠️  SQLite save returned False (check logs)")
    else:
        print("  ❌ Store was rejected (this is unexpected for the positive sample)")

    # ------ Verify the save -------------------------------------------------
    print("\n▶ Verify SQLite contents")
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT store_id, display_name, locality, ingested_at FROM stores")
        rows = cursor.fetchall()
        conn.close()
        if rows:
            print(f"  Found {len(rows)} record(s) in stores table:")
            for row in rows:
                print(f"    store_id={row[0]}, name={row[1]}, locality={row[2]}, ingested={row[3]}")
        else:
            print("  ⚠️  No records found in stores table")
    except Exception as exc:
        print(f"  ⚠️  Verification query failed: {exc}")

    # ------ Negative samples ------------------------------------------------
    print("\n▶ Negative tests (all should be REJECTED)")
    all_passed = True
    for label, text in NEGATIVE_FIXTURES:
        resolved = parse_and_resolve_store(text)
        status = "❌ REJECTED (correct)" if resolved is None else "⚠️  ACCEPTED (UNEXPECTED)"
        if resolved is not None:
            all_passed = False
        print(f"  {label:20s} → {status}")

    print("\n" + "=" * 72)
    if all_passed:
        print("  ✅ All negative samples correctly rejected")
    else:
        print("  ⚠️  Some negative samples were NOT rejected — review system prompt")
    print("=" * 72)