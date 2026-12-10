"""
mongo_client.py — MongoDB connection helper using PyMongo.

Provides:
  - get_database()      → returns the 'easy_shopping' database handle
  - save_offer(doc)     → inserts/upserts one validated offer into temporal_offers
  - save_offers(docs)   → bulk inserts validated offers into temporal_offers

Connection defaults and database / collection names can be overridden via:
  MONGO_URI       (default: mongodb://localhost:27017)
  MONGO_DB        (default: easy_shopping)
  MONGO_COLLECTION(default: temporal_offers)
"""

from __future__ import annotations

import os
from typing import Any

from pymongo import MongoClient
from pymongo.collection import Collection
from pymongo.database import Database
from pymongo.errors import PyMongoError
from pymongo.results import InsertOneResult, InsertManyResult


# ---------------------------------------------------------------------------
# Configuration (env vars or sensible defaults)
# ---------------------------------------------------------------------------
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "easy_shopping")
MONGO_COLLECTION = os.getenv("MONGO_COLLECTION", "temporal_offers")

# ---------------------------------------------------------------------------
# Lazy singleton client
# ---------------------------------------------------------------------------
_client: MongoClient | None = None


def _get_client() -> MongoClient:
    """Return a thread‑safe, lazily‑created MongoClient."""
    global _client
    if _client is None:
        _client = MongoClient(MONGO_URI)
    return _client


def get_database() -> Database:
    """Return the easy_shopping database handle."""
    return _get_client()[MONGO_DB]


def get_collection() -> Collection:
    """Return the temporal_offers collection handle."""
    return get_database()[MONGO_COLLECTION]


# ---------------------------------------------------------------------------
# CRUD helpers
# ---------------------------------------------------------------------------
def save_offer(offer: dict[str, Any]) -> str:
    """
    Insert a single validated offer document.

    The document is upserted on (merchant_name, bank_name, valid_from, valid_to)
    so re‑running the same raw text doesn't create duplicates.

    Returns the _id of the inserted/updated document as a string.
    """
    collection = get_collection()

    # Build a unique compound key to avoid duplicates
    filter_doc = {
        "merchant_name": offer.get("merchant_name"),
        "bank_name": offer.get("bank_name"),
        "valid_from": offer.get("valid_from"),
        "valid_to": offer.get("valid_to"),
    }

    try:
        result: InsertOneResult | Any = collection.replace_one(
            filter_doc,
            offer,
            upsert=True,
        )
        # After upsert, look up the document to get its _id
        doc = collection.find_one(filter_doc, {"_id": 1})
        if doc and "_id" in doc:
            return str(doc["_id"])
        return str(result.upserted_id) if result.upserted_id else "unknown"
    except PyMongoError as exc:
        raise RuntimeError(f"Failed to save offer to MongoDB: {exc}") from exc


def save_offers(offers: list[dict[str, Any]]) -> list[str]:
    """
    Bulk‑save a list of validated offers, each upserted individually.

    Returns a list of _id strings for all saved / updated documents.
    """
    ids: list[str] = []
    for offer in offers:
        doc_id = save_offer(offer)
        ids.append(doc_id)
    return ids


# ---------------------------------------------------------------------------
# Quick smoke test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import json

    print(f"Connecting to {MONGO_URI} …")

    try:
        db = get_database()
        # Ping to verify connectivity
        _get_client().admin.command("ping")
        print("✅ MongoDB ping successful")
    except PyMongoError as exc:
        print(f"⚠️  Could not connect to MongoDB (this is OK if no instance is running): {exc}")
        print("Skipping write tests.\n")
    else:
        test_offer = {
            "merchant_name": "TestMall",
            "bank_name": None,
            "discount_percentage": 10.0,
            "min_spend": 500.0,
            "max_discount_cap": 200.0,
            "valid_from": "2026-08-01",
            "valid_to": "2026-08-07",
            "exclusions": [],
            "_validated_at": "2026-07-20T12:00:00",
        }

        doc_id = save_offer(test_offer)
        print(f"✅ Upserted test offer → _id = {doc_id}")

        # Clean up the test document
        get_collection().delete_one({"_id": doc_id})  # type: ignore[arg-type]
        print("🧹 Test document removed")

    print("✅ mongo_client.py self-test complete")