from pydantic import BaseModel
from typing import Dict


class AdvisoryRequest(BaseModel):
    disease_name: str
    risk_level: str

    class Config:
        json_schema_extra = {
            "example": {
                "disease_name": "Malaria",
                "risk_level": "High"
            }
        }


class AdvisoryResponse(BaseModel):
    disease: str
    risk_level: str
    # BUG FIX: was bare `dict` — replaced with Dict[str, str] for proper validation
    advisory: Dict[str, str]

    class Config:
        json_schema_extra = {
            "example": {
                "disease": "Malaria",
                "risk_level": "High",
                "advisory": {
                    "precautions": "Use mosquito repellent; Avoid stagnant water",
                    "medications": "Antimalarial tablets",
                    "safety_tips": "Wear full-sleeve clothing at night"
                }
            }
        }
