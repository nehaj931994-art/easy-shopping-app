"""
validator.py — Financial logic and sanity checks for parsed offer data.

Checks performed:
  - Required fields present (merchant_name, valid_from, valid_to)
  - discount_percentage in [0, 100]
  - min_spend, max_discount_cap non-negative
  - valid_from / valid_to are real dates and valid_from <= valid_to
  - Exclusions is a list of strings
"""

from __future__ import annotations

import datetime
from typing import Any


def validate_offer(offer: dict[str, Any]) -> dict[str, Any]:
    """
    Validate a single parsed offer dictionary.

    Returns a dict with:
      - "valid": bool
      - "errors": list[str]   (human-readable messages)
      - "offer": dict         (the original offer, for chaining)
    """
    errors: list[str] = []

    # --- 1. Required string fields -------------------------------------------------
    if not isinstance(offer.get("merchant_name"), str) or not offer["merchant_name"].strip():
        errors.append("merchant_name must be a non-empty string")

    # --- 2. Numeric fields ---------------------------------------------------------
    discount = offer.get("discount_percentage")
    if discount is not None:
        try:
            discount = float(discount)
        except (TypeError, ValueError):
            errors.append("discount_percentage must be a number or null")
        else:
            if not (0 <= discount <= 100):
                errors.append(f"discount_percentage {discount} is out of range [0, 100]")

    min_spend = offer.get("min_spend")
    if min_spend is not None:
        try:
            min_spend = float(min_spend)
        except (TypeError, ValueError):
            errors.append("min_spend must be a number or null")
        else:
            if min_spend < 0:
                errors.append(f"min_spend {min_spend} cannot be negative")

    max_cap = offer.get("max_discount_cap")
    if max_cap is not None:
        try:
            max_cap = float(max_cap)
        except (TypeError, ValueError):
            errors.append("max_discount_cap must be a number or null")
        else:
            if max_cap < 0:
                errors.append(f"max_discount_cap {max_cap} cannot be negative")

    # --- 3. Date fields ------------------------------------------------------------
    valid_from = offer.get("valid_from")
    valid_to = offer.get("valid_to")

    def _parse_date(value: Any, label: str) -> datetime.date | None:
        if not isinstance(value, str) or not value.strip():
            errors.append(f"{label} must be a non-empty string in YYYY-MM-DD format")
            return None
        try:
            return datetime.date.fromisoformat(value)
        except (ValueError, TypeError):
            errors.append(f"{label} '{value}' is not a valid YYYY-MM-DD date")
            return None

    date_from = _parse_date(valid_from, "valid_from")
    date_to = _parse_date(valid_to, "valid_to")

    if date_from is not None and date_to is not None:
        if date_from > date_to:
            errors.append(
                f"valid_from ({valid_from}) must be <= valid_to ({valid_to})"
            )

    # --- 4. Exclusions -------------------------------------------------------------
    exclusions = offer.get("exclusions")
    if exclusions is not None:
        if not isinstance(exclusions, list):
            errors.append("exclusions must be a list of strings or null")
        else:
            for i, item in enumerate(exclusions):
                if not isinstance(item, str):
                    errors.append(f"exclusions[{i}] must be a string, got {type(item).__name__}")

    # --- 5. bank_name (optional but must be string or null) ------------------------
    bank = offer.get("bank_name")
    if bank is not None and not isinstance(bank, str):
        errors.append("bank_name must be a string or null")

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "offer": offer,
    }


# ---------------------------------------------------------------------------
# Quick self-test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    valid_offer = {
        "merchant_name": "Lifestyle Stores",
        "bank_name": "HDFC Bank",
        "discount_percentage": 15.0,
        "min_spend": 3000.0,
        "max_discount_cap": 1500.0,
        "valid_from": "2026-08-01",
        "valid_to": "2026-08-05",
        "exclusions": ["on-sale items"],
    }
    result = validate_offer(valid_offer)
    assert result["valid"], f"Expected valid but got: {result['errors']}"
    print("✅ Valid offer passed")

    broken = {
        "merchant_name": "",
        "bank_name": 123,
        "discount_percentage": 150,
        "min_spend": -100,
        "max_discount_cap": "xxx",
        "valid_from": "2026-13-01",
        "valid_to": "2020-01-01",
        "exclusions": [42],
    }
    result2 = validate_offer(broken)
    assert not result2["valid"], "Expected invalid"
    print(f"❌ Broken offer correctly flagged with {len(result2['errors'])} errors:")
    for e in result2["errors"]:
        print(f"   - {e}")
    print("\n✅ validator.py self-test complete")