from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict


class PredictionRequest(BaseModel):
    city:             str   = Field(..., example="Hyderabad")
    month:            str   = Field(..., example="June")
    temperature:      float = Field(..., ge=-10, le=55,  example=34.0)
    humidity:         float = Field(..., ge=0,   le=100, example=70.0)
    aqi:              int   = Field(..., ge=0,   le=500, example=120)
    disease_cases:    int   = Field(..., ge=0,           example=18)
    age:              int   = Field(..., ge=1,   le=120, example=30)
    altitude:         float = Field(..., ge=0,           example=500.0)
    duration:         int   = Field(..., ge=1,   le=365, example=5)
    disease_severity: str   = Field(...,                 example="Moderate")
    user_id:          Optional[str] = Field(None, example="64abc123def456")

    @validator("disease_severity")
    def validate_severity(cls, v):
        allowed = {"low", "medium", "moderate", "high", "critical"}
        if v.lower() not in allowed:
            raise ValueError(f"disease_severity must be one of: {allowed}")
        return v.capitalize()

    @validator("month")
    def validate_month(cls, v):
        allowed = {
            "January","February","March","April","May","June",
            "July","August","September","October","November","December"
        }
        v = v.capitalize()
        if v not in allowed:
            raise ValueError("month must be a valid month name")
        return v


class PredictionResponse(BaseModel):
    ml_prediction:  str
    risk_score:     float
    risk_level:     str
    confidence:     Optional[Dict[str, float]] = None
    advisory_tips:  Optional[List[str]] = None
