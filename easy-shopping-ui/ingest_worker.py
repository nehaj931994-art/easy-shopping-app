"""
ingest_worker.py — End-to-end ingestion pipeline.

Flow:
1. Accept raw promotional text.
2. Call DeepSeek API to extract structured JSON.
3. Validate the extracted offer using validator.py (financial sanity checks).
4. If valid, upsert into MongoDB collection 'temporal_offers' via mongo_client.py.

Usage (standalone test):
  python ingest_worker.py
"""

from __future__ import annotations

import datetime
import json
import logging
import os

from openai import OpenAI

from validator import validate_offer
from mongo_client import save_offer

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# DeepSeek client (reads DEEPSEEK_API_KEY from environment)
# ---------------------------------------------------------------------------
client = OpenAI(
    api_key=os.getenv("DEEPSEEK_API_KEY", ""),
    base_url="https://api.deepseek.com",
)

SYSTEM_PROMPT = (
    "You are a data extraction engine for a shopping assistant platform. "
    "Extract structured offer details from the provided promotional text. "
    "You must output valid JSON matching this exact structure: "
    '{"merchant_name": "string", "bank_name": "string or null", '
    '"discount_percentage": 0.0, "min_spend": 0.0, '
    '"max_discount_cap": 0.0, "valid_from": "YYYY-MM-DD", '
    '"valid_to": "YYYY-MM-DD", "exclusions": []}. '
    "Return ONLY JSON with no additional text or explanation."
)


# ---------------------------------------------------------------------------
# Extraction
# ---------------------------------------------------------------------------
def parse_raw_promotion(raw_text: str) -> dict:
    """
    Send raw promotional text to DeepSeek and return the parsed JSON dict.
    """
    response = client.chat.completions.create(
        model="deepseek-chat",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": raw_text},
        ],
        response_format={"type": "json_object"},
    )
    return json.loads(response.choices[0].message.content)


# ---------------------------------------------------------------------------
# Full pipeline: extract → validate → persist
# ---------------------------------------------------------------------------
def ingest_promotion(raw_text: str, *, dry_run: bool = False) -> dict:
    """
    Run the full ingestion pipeline on a single raw promotion string.

    Parameters
    ----------
    raw_text : str
        The unstructured promotional text (e.g. SMS, website blurb).
    dry_run : bool
        If True, validate but do NOT write to MongoDB.

    Returns
    -------
    dict with keys:
      - "success" : bool
      - "offer"   : dict   (the extracted offer)
      - "errors"  : list   (validation errors, if any)
      - "mongo_id": str or None
    """
    # Step 1 — Extract
    logger.info("Extracting offer from raw text …")
    try:
        offer = parse_raw_promotion(raw_text)
    except Exception as exc:
        logger.exception("DeepSeek extraction failed")
        return {"success": False, "offer": {}, "errors": [str(exc)], "mongo_id": None}

    logger.info("Extracted offer: %s", json.dumps(offer, indent=2))

    # Step 2 — Validate
    validation = validate_offer(offer)
    if not validation["valid"]:
        logger.warning("Validation failed: %s", validation["errors"])
        return {
            "success": False,
            "offer": offer,
            "errors": validation["errors"],
            "mongo_id": None,
        }

    logger.info("Offer passed validation ✓")

    # Step 3 — Persist
    if dry_run:
        logger.info("Dry-run mode — skipping MongoDB write")
        return {"success": True, "offer": offer, "errors": [], "mongo_id": None}

    # Stamp the document with metadata before saving
    offer["_ingested_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
    offer["_source_text"] = raw_text

    try:
        mongo_id = save_offer(offer)
        logger.info("Saved to temporal_offers with _id = %s", mongo_id)
    except Exception as exc:
        logger.exception("MongoDB write failed")
        return {
            "success": False,
            "offer": offer,
            "errors": [f"MongoDB error: {exc}"],
            "mongo_id": None,
        }

    return {"success": True, "offer": offer, "errors": [], "mongo_id": mongo_id}


# ---------------------------------------------------------------------------
# Standalone test / demo
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    SAMPLE_TEXTS = [
        (
            "Valid offer",
            "HDFC Bank Offer: Get 15% off up to Rs. 1500 on Lifestyle stores across Pune. "
            "Min spend Rs. 3000. Valid from 2026-08-01 to 2026-08-05. Excludes on-sale items.",
        ),
        (
            "Bank-less offer",
            "Flat 20% discount at Croma this weekend! Valid from 2026-08-10 to 2026-08-12. "
            "No minimum spend. Excludes Apple products, gaming consoles.",
        ),
        (
            "Malformed (bogus dates)",
            "Amazon Pay: 50% cashback up to Rs. 500. Valid from 2026-15-99 to 2026-01-01.",
        ),
    ]

    print("=" * 70)
    print("  Easy Shopping Assistant — Ingestion Worker Demo")
    print("=" * 70)

    for label, text in SAMPLE_TEXTS:
        print(f"\n--- {label} ---")
        print(f"RAW: {text[:80]}…")
        result = ingest_promotion(text, dry_run=True)  # dry_run to avoid needing MongoDB
        status = "✅ SUCCESS" if result["success"] else f"❌ FAILED ({len(result['errors'])} errors)"
        print(f"RESULT: {status}")
        if result["errors"]:
            for err in result["errors"]:
                print(f"  • {err}")
        if result["offer"]:
            print(f"  Offer: {json.dumps(result['offer'], indent=4)}")

    print("\n" + "=" * 70)
    print("  Demo complete.  Use ingest_promotion(text) in production.")
    print("=" * 70)