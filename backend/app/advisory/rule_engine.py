from typing import List


def generate_advisory(
    risk_level: str,
    aqi: float,
    temperature: float,
    disease_cases: int,
    humidity: float = 60,
    altitude: float = 0,
    duration: int = 3,
    age: int = 30
) -> List[str]:
    """
    Rule-based advisory engine.
    Generates health precautions based on environmental and traveller data.
    Works alongside the ML model prediction.

    Returns a list of actionable advisory strings.
    """
    precautions = []

    # ----------------------------
    # AQI Rules
    # ----------------------------
    if aqi > 300:
        precautions.append("Air quality is hazardous — stay indoors as much as possible")
        precautions.append("Wear N95/P100 respirator mask outdoors at all times")
    elif aqi > 200:
        precautions.append("Very unhealthy air quality — wear N95 mask outdoors")
        precautions.append("Avoid morning outdoor exercise")
    elif aqi > 150:
        precautions.append("Unhealthy air quality — wear surgical or N95 mask outdoors")
    elif aqi > 100:
        precautions.append("Moderate air pollution — sensitive groups should limit outdoor exposure")

    # ----------------------------
    # Temperature Rules
    # ----------------------------
    if temperature > 40:
        precautions.append("Extreme heat — avoid going outdoors between 11am and 4pm")
        precautions.append("Drink at least 3–4 litres of water per day to prevent heat stroke")
        precautions.append("Wear light-coloured, loose, full-sleeve clothing")
    elif temperature > 35:
        precautions.append("High temperature — stay hydrated and avoid direct sunlight")
        precautions.append("Carry a water bottle and ORS sachets")
    elif temperature > 30:
        precautions.append("Warm weather — drink adequate water and take breaks in shade")
    elif temperature < 10:
        precautions.append("Cold climate — wear layered warm clothing")
        precautions.append("Carry thermal innerwear and windproof jacket")

    # ----------------------------
    # Disease Cases Rules
    # ----------------------------
    if disease_cases > 70:
        precautions.append("High disease activity in this area — consult a doctor before travelling")
        precautions.append("Use mosquito repellent and avoid stagnant water areas")
        precautions.append("Boil or purify all drinking water")
    elif disease_cases > 40:
        precautions.append("Moderate disease cases reported — use mosquito repellent")
        precautions.append("Avoid eating raw street food and wash hands frequently")
    elif disease_cases > 15:
        precautions.append("Some disease activity reported — maintain basic hygiene")

    # ----------------------------
    # Humidity Rules
    # ----------------------------
    if humidity > 85:
        precautions.append("Very high humidity — risk of fungal infections; keep skin dry")
        precautions.append("Change clothes if sweating heavily; wear breathable fabrics")
    elif humidity > 70:
        precautions.append("High humidity — stay in ventilated areas and drink fluids")

    # ----------------------------
    # Altitude Rules
    # ----------------------------
    if altitude > 3000:
        precautions.append("High altitude — risk of altitude sickness (AMS); acclimatise slowly")
        precautions.append("Avoid alcohol and strenuous activity for the first 48 hours")
        precautions.append("Carry acetazolamide (Diamox) if prescribed by your doctor")
    elif altitude > 2000:
        precautions.append("Moderate altitude — drink extra fluids and rest frequently")
        precautions.append("Ascend slowly; avoid rapid elevation gain")

    # ----------------------------
    # Duration Rules
    # ----------------------------
    if duration > 10:
        precautions.append("Long trip — carry a 2-week supply of all prescription medications")
        precautions.append("Register with local health authorities if visiting remote areas")

    # ----------------------------
    # Age-based Rules
    # ----------------------------
    if age >= 65:
        precautions.append("Elderly traveller — carry complete medical history and prescriptions")
        precautions.append("Ensure travel insurance includes medical evacuation cover")
    elif age < 18:
        precautions.append("Young traveller — ensure all childhood vaccinations are up to date")

    # ----------------------------
    # Risk Level Rules
    # ----------------------------
    if risk_level.lower() in ("high", "critical"):
        precautions.append("Carry a basic medical kit: bandages, antiseptic, paracetamol, ORS")
        precautions.append("Keep emergency contact numbers and nearest hospital address saved")

    if risk_level.lower() == "critical":
        precautions.append("CRITICAL RISK — strongly reconsider travel to this destination")
        precautions.append("Consult a travel medicine specialist before departure")

    # ----------------------------
    # Default if nothing triggered
    # ----------------------------
    if not precautions:
        precautions.append("Conditions are generally safe — follow standard travel hygiene")
        precautions.append("Wash hands regularly, stay hydrated, and carry basic medicines")

    return precautions
