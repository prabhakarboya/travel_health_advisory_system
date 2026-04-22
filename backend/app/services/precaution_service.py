import pandas as pd
import os

# ----------------------------
# Load disease dataset once at startup
# ----------------------------
DISEASE_DATA_PATH = "backend/app/data/disease_data.csv"

try:
    disease_data = pd.read_csv(DISEASE_DATA_PATH)
    disease_data.columns = disease_data.columns.str.strip()
    # Normalize text columns
    disease_data["disease_name"] = disease_data["disease_name"].str.strip().str.lower()
    disease_data["risk_level"] = disease_data["risk_level"].str.strip().str.lower()
    print(f"✅ Disease dataset loaded: {len(disease_data)} records")
except FileNotFoundError:
    print(f"⚠️  Disease dataset not found at {DISEASE_DATA_PATH}")
    disease_data = pd.DataFrame()


DEFAULT_RESPONSE = {
    "precautions": "Follow general health and hygiene guidelines",
    "medications": "Consult a doctor before travel",
    "safety_tips": "Stay hydrated, avoid street food, carry a basic medical kit"
}


def get_precautions(disease_name: str, risk_level: str) -> dict:
    """
    Fetch precautions, medications, safety tips from the disease dataset
    based on disease name and risk level.

    Falls back to generic advice if no match found.
    """
    if disease_data.empty:
        return DEFAULT_RESPONSE

    disease_name_norm = disease_name.strip().lower()
    risk_level_norm = risk_level.strip().lower()

    # Try exact match on disease + risk level
    result = disease_data[
        (disease_data["disease_name"] == disease_name_norm) &
        (disease_data["risk_level"] == risk_level_norm)
    ]

    if not result.empty:
        row = result.iloc[0]
        return {
            "precautions": str(row.get("precautions", DEFAULT_RESPONSE["precautions"])),
            "medications": str(row.get("medications", DEFAULT_RESPONSE["medications"])),
            "safety_tips": str(row.get("safety_tips", DEFAULT_RESPONSE["safety_tips"]))
        }

    # Partial match — try disease name only, pick closest risk level
    partial = disease_data[disease_data["disease_name"] == disease_name_norm]

    if not partial.empty:
        row = partial.iloc[0]
        return {
            "precautions": str(row.get("precautions", DEFAULT_RESPONSE["precautions"])),
            "medications": str(row.get("medications", DEFAULT_RESPONSE["medications"])),
            "safety_tips": str(row.get("safety_tips", DEFAULT_RESPONSE["safety_tips"]))
        }

    # No match at all
    return DEFAULT_RESPONSE


def get_all_diseases() -> list:
    """
    Return list of all unique disease names in the dataset.
    Useful for frontend dropdown menus.
    """
    if disease_data.empty:
        return []
    return sorted(disease_data["disease_name"].unique().tolist())


def get_risk_levels_for_disease(disease_name: str) -> list:
    """
    Return available risk levels for a specific disease.
    """
    if disease_data.empty:
        return []
    matches = disease_data[
        disease_data["disease_name"] == disease_name.strip().lower()
    ]
    return matches["risk_level"].unique().tolist()
