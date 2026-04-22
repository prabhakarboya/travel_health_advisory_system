from fastapi import APIRouter, HTTPException

from backend.app.services.precaution_service import (
    get_precautions,
    get_all_diseases,
    get_risk_levels_for_disease
)
from backend.app.advisory.rule_engine import generate_advisory
from backend.app.schemas.advisory_schema import AdvisoryRequest, AdvisoryResponse

router = APIRouter()


@router.post(
    "/get-advisory",
    response_model=AdvisoryResponse,
    summary="Get health advisory for a disease and risk level"
)
def advisory_route(data: AdvisoryRequest):
    """
    Returns precautions, medications, and safety tips
    from the disease dataset for the given disease and risk level.
    """
    advisory_data = get_precautions(
        disease_name=data.disease_name,
        risk_level=data.risk_level
    )

    if not advisory_data:
        raise HTTPException(
            status_code=404,
            detail=f"No advisory found for disease '{data.disease_name}' at risk level '{data.risk_level}'"
        )

    return {
        "disease": data.disease_name,
        "risk_level": data.risk_level,
        "advisory": advisory_data
    }


@router.get(
    "/diseases",
    summary="Get list of all diseases in the dataset"
)
def list_diseases():
    """
    Returns all unique disease names available in the dataset.
    Useful for populating frontend dropdowns.
    """
    diseases = get_all_diseases()
    return {"diseases": diseases, "count": len(diseases)}


@router.get(
    "/diseases/{disease_name}/risk-levels",
    summary="Get available risk levels for a disease"
)
def disease_risk_levels(disease_name: str):
    """
    Returns the risk levels available in the dataset for a given disease.
    """
    levels = get_risk_levels_for_disease(disease_name)
    if not levels:
        raise HTTPException(
            status_code=404,
            detail=f"Disease '{disease_name}' not found in dataset"
        )
    return {"disease": disease_name, "risk_levels": levels}


@router.post(
    "/generate-tips",
    summary="Generate rule-based advisory tips from environmental data"
)
def generate_tips(
    risk_level: str,
    aqi: float,
    temperature: float,
    disease_cases: int,
    humidity: float = 60,
    altitude: float = 0,
    duration: int = 3,
    age: int = 30
):
    """
    Runs the advisory rule engine directly.
    Returns a list of health tips based on the input environmental factors.
    """
    tips = generate_advisory(
        risk_level=risk_level,
        aqi=aqi,
        temperature=temperature,
        disease_cases=disease_cases,
        humidity=humidity,
        altitude=altitude,
        duration=duration,
        age=age
    )
    return {
        "risk_level": risk_level,
        "tips": tips,
        "count": len(tips)
    }
