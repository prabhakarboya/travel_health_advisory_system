import pandas as pd
import numpy as np

BASE           = "backend/app/data"
WEATHER_PATH   = f"{BASE}/weather_data.csv"
POLLUTION_PATH = f"{BASE}/pollution_data.csv"
DISEASE_PATH   = f"{BASE}/disease_data.csv"


def _load(path, name):
    try:
        df = pd.read_csv(path)
        df.columns = df.columns.str.strip()
        print(f"✅ {name}: {len(df)} rows")
        return df
    except FileNotFoundError:
        print(f"⚠️  {name} not found at {path}")
        return pd.DataFrame()


weather_df   = _load(WEATHER_PATH,   "Weather")
pollution_df = _load(POLLUTION_PATH, "Pollution")
disease_df   = _load(DISEASE_PATH,   "Disease")


def _norm(df, col):
    if col in df.columns:
        df = df.copy()
        df[col] = df[col].astype(str).str.strip().str.lower()
    return df


weather_df   = _norm(weather_df,   "city")
pollution_df = _norm(pollution_df, "city")
if "disease_name" in disease_df.columns:
    disease_df = _norm(disease_df, "disease_name")
if "risk_level" in disease_df.columns:
    disease_df = _norm(disease_df, "risk_level")


def fetch_weather_data(city: str) -> dict:
    """Look up weather from weather_data.csv. Averages multiple rows per city."""
    if weather_df.empty:
        return {"city": city, "temperature": 30.0, "humidity": 60,
                "altitude": 500.0, "wind_speed": 10.0,
                "season": "Unknown", "climate_type": "Unknown",
                "rainfall_mm": 100.0, "uv_index": 5}

    key  = city.strip().lower()
    rows = weather_df[weather_df["city"] == key]
    if rows.empty:
        rows = weather_df[weather_df["city"].str.contains(key, na=False)]

    src = rows if not rows.empty else weather_df

    def mean(col):
        return round(float(src[col].mean()), 1) if col in src.columns else None

    def mode(col):
        return src[col].mode()[0] if col in src.columns and not src[col].isna().all() else "Unknown"

    return {
        "city":         city,
        "temperature":  mean("temperature") or 30.0,
        "humidity":     int(src["humidity"].mean()) if "humidity" in src.columns else 60,
        "altitude":     mean("altitude") or 500.0,
        "wind_speed":   mean("wind_speed") or 10.0,
        "season":       mode("season"),
        "climate_type": mode("climate_type"),
        "rainfall_mm":  mean("rainfall_mm") or 100.0,
        "uv_index":     int(src["uv_index"].mean()) if "uv_index" in src.columns else 5,
    }


def fetch_pollution_data(city: str) -> dict:
    """Look up AQI/pollution from pollution_data.csv."""
    if pollution_df.empty:
        return {"city": city, "aqi": 100, "pm25": 45.0,
                "pm10": 80.0, "pollution_level": "Moderate"}

    key  = city.strip().lower()
    rows = pollution_df[pollution_df["city"] == key]
    if rows.empty:
        rows = pollution_df[pollution_df["city"].str.contains(key, na=False)]

    src = rows if not rows.empty else pollution_df

    def mean(col):
        return round(float(src[col].mean()), 2) if col in src.columns else 0.0

    level = src["pollution_level"].mode()[0] if "pollution_level" in src.columns else "Moderate"

    return {
        "city":            city,
        "aqi":             int(src["AQI"].mean()) if "AQI" in src.columns else 100,
        "pm25":            mean("PM2.5"),
        "pm10":            mean("PM10"),
        "no2":             mean("NO2"),
        "so2":             mean("SO2"),
        "co":              mean("CO"),
        "pollution_level": level,
    }


def fetch_disease_data(city: str) -> dict:
    """
    disease_data.csv has no city or case-count column — it is an advisory table.
    Estimate disease cases from real AQI + temperature pulled from CSVs.
    """
    w = fetch_weather_data(city)
    p = fetch_pollution_data(city)
    temp = w.get("temperature", 30)
    aqi  = p.get("aqi", 100)
    base_score = (aqi / 500) * 60 + (max(temp - 20, 0) / 30) * 40
    cases = int(np.clip(round(base_score) + np.random.randint(-5, 5), 0, 100))
    return {"city": city, "disease_cases": cases}


def fetch_disease_advisory(disease_name: str, risk_level: str) -> dict:
    """Look up advisory from disease_data.csv by disease + risk_level."""
    default = {
        "precautions": "Follow general hygiene guidelines",
        "medications": "Consult a doctor before travel",
        "safety_tips": "Stay hydrated and carry basic medicines"
    }
    if disease_df.empty:
        return default

    d = disease_name.strip().lower()
    r = risk_level.strip().lower()

    rows = disease_df[disease_df["disease_name"] == d]
    if "risk_level" in disease_df.columns and not rows.empty:
        filtered = rows[rows["risk_level"] == r]
        if not filtered.empty:
            rows = filtered

    if rows.empty:
        return default

    row = rows.iloc[0]
    return {
        "precautions": str(row.get("precautions", default["precautions"])),
        "medications":  str(row.get("medications",  default["medications"])),
        "safety_tips":  str(row.get("safety_tips",  default["safety_tips"])),
    }


def fetch_all_data(city: str) -> dict:
    """Combined fetch: weather + pollution + estimated disease cases."""
    w = fetch_weather_data(city)
    p = fetch_pollution_data(city)
    d = fetch_disease_data(city)
    return {
        "city":            city,
        "temperature":     w["temperature"],
        "humidity":        w["humidity"],
        "altitude":        w["altitude"],
        "wind_speed":      w.get("wind_speed", 10.0),
        "season":          w.get("season", "Unknown"),
        "climate_type":    w.get("climate_type", "Unknown"),
        "rainfall_mm":     w.get("rainfall_mm", 100.0),
        "uv_index":        w.get("uv_index", 5),
        "aqi":             p["aqi"],
        "pm25":            p["pm25"],
        "pm10":            p["pm10"],
        "no2":             p.get("no2", 0.0),
        "so2":             p.get("so2", 0.0),
        "co":              p.get("co", 0.0),
        "pollution_level": p["pollution_level"],
        "disease_cases":   d["disease_cases"],
    }


def get_available_cities() -> dict:
    """All unique cities found in your CSVs — for frontend city dropdown."""
    w = sorted(weather_df["city"].unique().tolist())   if not weather_df.empty   else []
    p = sorted(pollution_df["city"].unique().tolist()) if not pollution_df.empty else []
    all_cities = sorted(set(w + p))
    return {"all_cities": all_cities, "weather_cities": w,
            "pollution_cities": p, "total": len(all_cities)}
