from fastapi import APIRouter, HTTPException
from backend.app.services.api_fetch_service import (
    fetch_all_data,
    fetch_weather_data,
    fetch_pollution_data,
    fetch_disease_advisory,
    get_available_cities
)

router = APIRouter()


@router.get(
    "/cities",
    summary="List all cities available in the datasets"
)
def list_cities():
    """
    Returns all unique city names found in weather_data.csv
    and pollution_data.csv. Use this to populate the frontend
    city dropdown — it reflects YOUR actual data, not hardcoded values.
    """
    return get_available_cities()


@router.get(
    "/city/{city_name}",
    summary="Fetch all environmental data for a city from CSVs"
)
def get_city_data(city_name: str):
    """
    Returns combined weather + pollution + estimated disease cases
    for a city, sourced directly from your CSV datasets.
    Use this to auto-fill the prediction form when user selects a city.
    """
    data = fetch_all_data(city_name)
    if not data:
        raise HTTPException(status_code=404, detail=f"No data found for city: {city_name}")
    return data


@router.get(
    "/city/{city_name}/weather",
    summary="Fetch weather data for a city"
)
def get_city_weather(city_name: str):
    return fetch_weather_data(city_name)


@router.get(
    "/city/{city_name}/pollution",
    summary="Fetch pollution/AQI data for a city"
)
def get_city_pollution(city_name: str):
    return fetch_pollution_data(city_name)


@router.get(
    "/disease-advisory",
    summary="Get disease advisory from disease_data.csv"
)
def get_disease_advisory(disease_name: str, risk_level: str):
    """
    Looks up precautions, medications, safety_tips from disease_data.csv
    for a given disease name and risk level.
    """
    return fetch_disease_advisory(disease_name, risk_level)
