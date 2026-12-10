# schemas.py

OFFER_SCHEMA_TEMPLATE = {
    "merchant_name": "string",
    "bank_name": "string or null",
    "discount_percentage": "float or null",
    "min_spend": "float or null",
    "max_discount_cap": "float or null",
    "valid_from": "YYYY-MM-DD",
    "valid_to": "YYYY-MM-DD",
    "exclusions": ["string"]
}

# Optional: Add your store schema template here too, based on your system design requirements
STORE_SCHEMA_TEMPLATE = {
    "store_id": "string",
    "display_name": "string",
    "store_type": "string", # e.g., 'standalone' or 'mall'
    "mall_id": "string or null",
    "locality_id": "string",
    "geo_coordinates": {
        "lat": 0.0,
        "lng": 0.0
    },
    "floor_label": "string or null",
    "unit_label": "string or null"
}