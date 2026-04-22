import pandas as pd
import numpy as np
import os


def merge_datasets():
    """
    Merges weather, pollution, and disease datasets.
    Produces final_merged_dataset.csv for ML training.

    Column naming is standardized to EXACTLY match predict.py:
      City, Month, Temperature, Humidity, AQI,
      Disease_Cases, Age, Altitude, Duration, Risk_Level
    """
    print("📂 Loading datasets...")
    base = "backend/app/data"

    weather   = pd.read_csv(f"{base}/weather_dataset.csv")
    pollution = pd.read_csv(f"{base}/pollution_dataset.csv")

    print(f"  Weather rows:   {len(weather)}")
    print(f"  Pollution rows: {len(pollution)}")

    weather.columns   = weather.columns.str.strip()
    pollution.columns = pollution.columns.str.strip()

    # ── Normalize city keys for joining ─────────────────────────────
    weather["city_key"]   = weather["city"].astype(str).str.strip().str.lower()
    pollution["city_key"] = pollution["city"].astype(str).str.strip().str.lower()

    # ── Extract Month ────────────────────────────────────────────────
    # date_recorded has mixed formats: "5/14/2023" and bare numbers like "27"
    weather["date_parsed"] = pd.to_datetime(
        weather["date_recorded"], errors="coerce"
    )
    weather["Month"] = weather["date_parsed"].dt.strftime("%B").fillna("January")

    # ── Average pollution per city ───────────────────────────────────
    poll_avg = pollution.groupby("city_key").agg(
        AQI=("AQI", "mean"),
    ).reset_index()

    # ── Merge ────────────────────────────────────────────────────────
    merged = weather.merge(poll_avg, on="city_key", how="left")
    median_aqi = poll_avg["AQI"].median()
    merged["AQI"] = merged["AQI"].fillna(median_aqi)

    print(f"  After merge: {len(merged)} rows")

    # ── Synthetic Disease_Cases ──────────────────────────────────────
    np.random.seed(42)
    aqi_score  = (merged["AQI"] / 500) * 60
    temp_score = ((merged["temperature"] - 20).clip(lower=0) / 30) * 40
    noise      = np.random.randint(-5, 6, size=len(merged))
    merged["Disease_Cases"] = (
        aqi_score + temp_score + noise
    ).clip(0, 100).round().astype(int)

    # ── Synthetic Age & Duration ─────────────────────────────────────
    merged["Age"]      = np.random.randint(18, 71, size=len(merged))
    merged["Duration"] = np.random.randint(1,  15, size=len(merged))

    # ── Risk_Level using "Moderate" (matches disease_data.csv) ───────
    def calculate_risk(row):
        aqi   = row.get("AQI", 0)             or 0
        cases = row.get("Disease_Cases", 0)   or 0
        temp  = row.get("temperature", 25)    or 25
        if aqi > 200 or cases > 70 or temp > 38:
            return "High"
        elif aqi > 120 or cases > 40 or temp > 32:
            return "Moderate"
        else:
            return "Low"

    merged["Risk_Level"] = merged.apply(calculate_risk, axis=1)

    # ── Rename columns to EXACTLY match predict.py feature_map ───────
    # predict.py uses: City, Month, Temperature, Humidity, AQI,
    #                  Disease_Cases, Age, Altitude, Duration
    merged = merged.rename(columns={
        "city":        "City",
        "temperature": "Temperature",
        "humidity":    "Humidity",
        "altitude":    "Altitude",
    })
    # Month, AQI, Disease_Cases, Age, Duration already correct

    # ── Final columns ────────────────────────────────────────────────
    final_cols = [
        "City",
        "Month",
        "Temperature",
        "Humidity",
        "AQI",
        "Disease_Cases",
        "Age",
        "Altitude",
        "Duration",
        "Risk_Level",
    ]
    final_cols = [c for c in final_cols if c in merged.columns]
    final = merged[final_cols].dropna()

    print(f"\n  Final rows:  {len(final)}")
    print(f"  Columns:     {list(final.columns)}")
    print(f"  Risk dist:\n{final['Risk_Level'].value_counts()}")

    output = f"{base}/final_merged_dataset.csv"
    final.to_csv(output, index=False)
    print(f"\n✅ Saved → {output}")
    return final


if __name__ == "__main__":
    merge_datasets()
