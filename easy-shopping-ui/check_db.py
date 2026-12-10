import sqlite3
import json

# Connect to your SQLite database
conn = sqlite3.connect("stores_master.db")
cursor = conn.cursor()

# Get the total count of stores
cursor.execute("SELECT COUNT(*) FROM stores")
total_count = cursor.fetchone()[0]
print(f"Total number of stores in database: {total_count}\n")

# Fetch all store entries
cursor.execute("SELECT store_id, display_name, brand_name, locality, raw_json FROM stores")
rows = cursor.fetchall()

print("--- Complete List of Stores ---")
for row in rows:
    store_id, display_name, brand_name, locality, raw_json = row
    store_data = json.loads(raw_json)
    
    print(f"Store ID: {store_id}")
    print(f"Display Name: {display_name}")
    print(f"Brand: {brand_name}")
    print(f"Locality: {locality}")
    print(f"Mall / Location: {store_data.get('mall_id')} ({store_data.get('floor_label')})")
    print("-" * 35)

conn.close()