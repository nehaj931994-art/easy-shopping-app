"""
view_db.py — Quick viewer for the stores_master.db SQLite database.
Connects to stores_master.db, fetches all rows from the stores table,
and prints each record as formatted JSON.
"""

from __future__ import annotations

import json
import sqlite3

DB_PATH = "stores_master.db"


def main() -> None:
    print("=" * 72)
    print("  stores_master.db — stores table contents")
    print("=" * 72)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM stores")
    rows = cursor.fetchall()

    if not rows:
        print("\n  (empty — no records in stores table)")
        conn.close()
        return

    # Get column names for readable output
    col_names = [desc[0] for desc in cursor.description]

    print(f"\n  Found {len(rows)} record(s):\n")

    for i, row in enumerate(rows, start=1):
        record = dict(zip(col_names, row))
        # Pull out the full JSON blob for pretty-printing
        raw_json = record.pop("raw_json", None)
        try:
            parsed = json.loads(raw_json) if raw_json else record
        except json.JSONDecodeError:
            parsed = raw_json

        print(f"  --- Record {i} ---")
        print(f"  store_id     : {record.get('store_id')}")
        print(f"  display_name : {record.get('display_name')}")
        print(f"  brand_name   : {record.get('brand_name')}")
        print(f"  store_type   : {record.get('store_type')}")
        print(f"  mall_id      : {record.get('mall_id')}")
        print(f"  locality     : {record.get('locality')}")
        print(f"  geo_lat      : {record.get('geo_lat')}")
        print(f"  geo_lng      : {record.get('geo_lng')}")
        print(f"  floor_label  : {record.get('floor_label')}")
        print(f"  unit_label   : {record.get('unit_label')}")
        print(f"  ingested_at  : {record.get('ingested_at')}")
        print(f"\n  Full JSON:")
        print(f"  {json.dumps(parsed, indent=4)}")
        print()

    conn.close()
    print("=" * 72)


if __name__ == "__main__":
    main()