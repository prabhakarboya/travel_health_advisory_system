# ── Individual risk scorers ────────────────────────────────────────

def calculate_aqi_risk(aqi: float) -> float:
    if aqi <= 50:   return 10
    if aqi <= 100:  return 25
    if aqi <= 150:  return 45
    if aqi <= 200:  return 65
    if aqi <= 300:  return 85
    return 100

def calculate_temperature_risk(temp: float) -> float:
    if 18 <= temp <= 28: return 5
    if 28 < temp <= 33:  return 25
    if 33 < temp <= 38:  return 55
    if temp > 38:        return 85
    return 30  # cold weather

def calculate_age_risk(age: int) -> float:
    if age < 18:    return 35
    if age < 30:    return 10
    if age <= 50:   return 25
    if age <= 65:   return 55
    return 85

def calculate_disease_severity_risk(severity: str) -> float:
    return {"low": 15, "medium": 40, "moderate": 40,
            "high": 75, "critical": 100}.get(severity.lower(), 30)

def calculate_humidity_risk(humidity: float) -> float:
    if 30 <= humidity <= 55: return 10
    if humidity <= 75:       return 35
    if humidity <= 90:       return 60
    return 80

def calculate_altitude_risk(altitude: float) -> float:
    if altitude < 1000:  return 10
    if altitude <= 2000: return 35
    if altitude <= 3000: return 60
    return 85

def calculate_duration_risk(days: int) -> float:
    if days <= 2:   return 10
    if days <= 5:   return 25
    if days <= 10:  return 45
    return 65

def calculate_disease_cases_risk(cases: int) -> float:
    if cases <= 10: return 10
    if cases <= 30: return 30
    if cases <= 60: return 60
    if cases <= 80: return 80
    return 100


# ── Composite weighted score ───────────────────────────────────────

def calculate_risk_score(
    age:              int,
    aqi:              float,
    temperature:      float,
    humidity:         float,
    altitude:         float,
    duration:         int,
    disease_severity: str,
    disease_cases:    int = 0,
) -> float:
    """
    Weighted composite risk score 0-100.
    Weights: AQI 25%, severity 20%, temp 15%, age 15%,
             humidity 10%, altitude 8%, duration 5%, cases 2%
    """
    score = (
        0.25 * calculate_aqi_risk(aqi) +
        0.20 * calculate_disease_severity_risk(disease_severity) +
        0.15 * calculate_temperature_risk(temperature) +
        0.15 * calculate_age_risk(age) +
        0.10 * calculate_humidity_risk(humidity) +
        0.08 * calculate_altitude_risk(altitude) +
        0.05 * calculate_duration_risk(duration) +
        0.02 * calculate_disease_cases_risk(disease_cases)
    )
    return round(score, 2)


def get_risk_level(score: float) -> str:
    """
    Convert numeric score to label.
    Uses same labels as disease_data.csv: Low / Moderate / High / Critical
    """
    if score <= 20:  return "Low"
    if score <= 45:  return "Moderate"
    if score <= 70:  return "High"
    return "Critical"
