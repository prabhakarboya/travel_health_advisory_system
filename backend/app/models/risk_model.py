from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime


class RiskModel(BaseModel):
    """
    Represents a Trip/Risk prediction document stored in MongoDB.
    """
    user_id: Optional[str] = None

    # Trip details
    city: str
    month: str
    temperature: float
    humidity: float
    aqi: int
    disease_cases: int
    age: int
    altitude: float
    duration: int
    disease_severity: str

    # Prediction outputs
    ml_prediction: str
    ml_confidence: Optional[Dict[str, float]] = {}
    risk_score: float
    risk_level: str
    advisory_tips: Optional[List[str]] = []

    created_at: datetime = datetime.utcnow()

    class Config:
        json_schema_extra = {
            "example": {
                "city": "Hyderabad",
                "month": "June",
                "temperature": 36.0,
                "humidity": 72,
                "aqi": 145,
                "disease_cases": 22,
                "age": 30,
                "altitude": 540.0,
                "duration": 5,
                "disease_severity": "Medium",
                "ml_prediction": "High",
                "risk_score": 63.5,
                "risk_level": "High",
                "advisory_tips": [
                    "Wear N95 mask outdoors",
                    "Stay hydrated"
                ]
            }
        }
