"""
check_offers.py — Diagnostic script for MongoDB temporal_offers collection.
Checks MongoDB availability, document count, and prints all saved offers.
Uses the same defaults as mongo_client.py:
  MONGO_URI       = mongodb://localhost:27017
  MONGO_DB        = easy_shopping
  MONGO_COLLECTION = temporal_offers
"""

from __future__ import annotations

import json
import os
import sys

from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError, PyMongoError

# ---------------------------------------------------------------------------
# Configuration (matches mongo_client.py)
# ---------------------------------------------------------------------------
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "easy_shopping")
MONGO_COLLECTION = os.getenv("MONGO_COLLECTION", "temporal_offers")


def main() -> None:
    print("=" * 72)
    print("  MongoDB Offers Check — temporal_offers")
    print("=" * 72)
    print(f"\n  URI        : {MONGO_URI}")
    print(f"  Database   : {MONGO_DB}")
    print(f"  Collection : {MONGO_COLLECTION}")

    # Step 1: Attempt connection
    print("\n  [1] Connecting to MongoDB …")
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        # Force connection attempt
        client.admin.command("ping")
        print("  ✅ MongoDB is reachable (ping OK)")
    except ServerSelectionTimeoutError as exc:
        print(f"  ❌ MongoDB is NOT reachable on {MONGO_URI}")
        print(f"     Error: {exc}")
        print("\n  Suggestions:")
        print("     - Start MongoDB: 'net start MongoDB' or 'mongod --dbpath <path>'")
        print("     - Or install MongoDB Community Edition from mongodb.com/try/download/community")
        print("     - Or set MONGO_URI to point to an Atlas / remote cluster")
        print()
        print("=" * 72)
        sys.exit(1)
    except PyMongoError as exc:
        print(f"  ❌ MongoDB error: {exc}")
        sys.exit(1)

    # Step 2: Access database and collection
    db = client[MONGO_DB]
    collection = db[MONGO_COLLECTION]

    # Step 3: Count documents
    total = collection.count_documents({})
    print(f"\n  [2] Document count: {total}")

    if total == 0:
        print("\n  (collection exists but is empty)")
    else:
        print(f"\n  --- Complete List of Offers ({total} document(s)) ---")
        for i, offer in enumerate(collection.find({}), start=1):
            offer["_id"] = str(offer["_id"])
            print(f"\n  >>> Offer #{i}")
            print(json.dumps(offer, indent=4))
            print("  " + "-" * 60)

    # Step 4: Show collection stats
    print(f"\n  [3] Collection '{MONGO_COLLECTION}' in db '{MONGO_DB}' — OK")
    db_names = client.list_database_names()
    print(f"  [4] Available databases: {', '.join(db_names)}")

    client.close()
    print()
    print("=" * 72)


if __name__ == "__main__":
    main()
