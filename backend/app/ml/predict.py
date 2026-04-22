import joblib
import numpy as np
import os

MODEL_PATH    = "backend/app/ml/model.pkl"
ENCODERS_PATH = "backend/app/ml/encoders.pkl"
FEATURES_PATH = "backend/app/ml/feature_cols.pkl"

try:
    model        = joblib.load(MODEL_PATH)
    encoders     = joblib.load(ENCODERS_PATH)
    feature_cols = joblib.load(FEATURES_PATH)
    print("✅ ML Model loaded successfully")
    print(f"   Features: {feature_cols}")
    print(f"   Classes:  {sorted(model.classes_)}")
except FileNotFoundError as e:
    print(f"⚠️  Model not found: {e}. Run train_model.py first.")
    model = None
    encoders = {}
    feature_cols = []


def _encode(value: str, key: str) -> int:
    """Encode a categorical value safely. Falls back to midpoint if unseen."""
    if key not in encoders:
        return 0
    le = encoders[key]
    if value in le.classes_:
        return int(le.transform([value])[0])
    return len(le.classes_) // 2


def preprocess_input(data: dict) -> np.ndarray | None:
    """
    Convert prediction request dict → model-ready numpy array.

    Keys in data (from PredictionRequest.dict()):
      city, month, temperature, humidity, aqi,
      disease_cases, age, altitude, duration

    feature_map keys MUST exactly match the column names saved in
    feature_cols.pkl (produced by train_model.py):
      City, Month, Temperature, Humidity, AQI,
      Disease_Cases, Age, Altitude, Duration
    """
    try:
        feature_map = {
            "City":          _encode(str(data.get("city", "")),  "City"),
            "Month":         _encode(str(data.get("month", "")), "Month"),
            "Temperature":   float(data.get("temperature",   30)),
            "Humidity":      float(data.get("humidity",       60)),
            "AQI":           float(data.get("aqi",           100)),
            "Disease_Cases": float(data.get("disease_cases",  10)),
            "Age":           float(data.get("age",            30)),
            "Altitude":      float(data.get("altitude",      500)),
            "Duration":      float(data.get("duration",        3)),
        }

        features = np.array([[feature_map[col] for col in feature_cols]])
        return features

    except KeyError as e:
        print(f"❌ Feature key error: {e}. feature_cols={feature_cols}")
        return None
    except Exception as e:
        print(f"❌ Preprocessing error: {e}")
        return None


def predict_risk(data: dict) -> str | None:
    if model is None:
        return None
    arr = preprocess_input(data)
    if arr is None:
        return None
    try:
        return str(model.predict(arr)[0])
    except Exception as e:
        print(f"❌ Prediction error: {e}")
        return None


def predict_risk_with_confidence(data: dict) -> dict:
    if model is None:
        return {"risk_level": "Unknown", "confidence": {}}
    arr = preprocess_input(data)
    if arr is None:
        return {"risk_level": "Unknown", "confidence": {}}
    try:
        prediction = str(model.predict(arr)[0])
        proba      = model.predict_proba(arr)[0]
        confidence = {
            cls: round(float(p) * 100, 1)
            for cls, p in zip(model.classes_, proba)
        }
        return {"risk_level": prediction, "confidence": confidence}
    except Exception as e:
        print(f"❌ Confidence prediction error: {e}")
        return {"risk_level": "Unknown", "confidence": {}}
