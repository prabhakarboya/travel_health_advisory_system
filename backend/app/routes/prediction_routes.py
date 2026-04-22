from fastapi import APIRouter, HTTPException
from datetime import datetime

from backend.app.ml.predict import predict_risk_with_confidence
from backend.app.services.risk_calculator import calculate_risk_score, get_risk_level
from backend.app.advisory.rule_engine import generate_advisory
from backend.app.schemas.prediction_schema import PredictionRequest, PredictionResponse
from backend.app.database.trip_collection import save_trip

router = APIRouter()


@router.post(
    "/predict-risk",
    response_model=PredictionResponse,
    summary="Predict travel health risk"
)
def predict_risk_route(data: PredictionRequest):
    input_data = data.dict()

    # 1. ML Prediction
    ml_result     = predict_risk_with_confidence(input_data)
    ml_prediction = ml_result.get("risk_level", "Unknown")
    confidence    = ml_result.get("confidence", {})

    if ml_prediction == "Unknown":
        raise HTTPException(
            status_code=503,
            detail="ML model not available. Run train_model.py first."
        )

    # 2. Rule-based Risk Score
    risk_score = calculate_risk_score(
        age=data.age,
        aqi=data.aqi,
        temperature=data.temperature,
        humidity=data.humidity,
        altitude=data.altitude,
        duration=data.duration,
        disease_severity=data.disease_severity,
        disease_cases=data.disease_cases
    )
    risk_level = get_risk_level(risk_score)

    # 3. Advisory Tips (rule engine uses the weighted risk_level)
    advisory_tips = generate_advisory(
        risk_level=risk_level,
        aqi=data.aqi,
        temperature=data.temperature,
        disease_cases=data.disease_cases,
        humidity=data.humidity,
        altitude=data.altitude,
        duration=data.duration,
        age=data.age
    )

    # 4. Save to MongoDB
    trip_data = {
        "city":            data.city,
        "month":           data.month,
        "temperature":     data.temperature,
        "humidity":        data.humidity,
        "aqi":             data.aqi,
        "disease_cases":   data.disease_cases,
        "age":             data.age,
        "altitude":        data.altitude,
        "duration":        data.duration,
        "disease_severity":data.disease_severity,
        "ml_prediction":   ml_prediction,
        "ml_confidence":   confidence,
        "risk_score":      risk_score,
        "risk_level":      risk_level,
        "advisory_tips":   advisory_tips,
        "created_at":      datetime.utcnow().isoformat()
    }
    try:
        save_trip(trip_data)
    except Exception as e:
        print(f"⚠️  DB save failed: {e}")

    # 5. Return full response including advisory_tips
    return {
        "ml_prediction": ml_prediction,
        "risk_score":    risk_score,
        "risk_level":    risk_level,
        "confidence":    confidence,
        "advisory_tips": advisory_tips,   # ← now included in response
    }


@router.get("/trips", summary="All saved trips")
def get_all_trips():
    from backend.app.database.trip_collection import get_all_trips
    trips = get_all_trips()
    return {"trips": trips, "count": len(trips)}


@router.get("/trips/{user_id}", summary="User trip history")
def get_user_trips(user_id: str):
    from backend.app.database.trip_collection import get_user_trips
    trips = get_user_trips(user_id)
    return {"user_id": user_id, "trips": trips, "count": len(trips)}
