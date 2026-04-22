import os
from dotenv import load_dotenv

load_dotenv()


class Settings:

    PROJECT_NAME: str = "Travel Health Advisory System"
    VERSION: str = "1.0.0"

    # MongoDB
    MONGO_URL: str = os.getenv("MONGO_URL", "mongodb://localhost:27017")
    DB_NAME: str = os.getenv("DB_NAME", "travel_health_db")

    # ML Model paths
    MODEL_PATH: str = "backend/app/ml/model.pkl"
    ENCODERS_PATH: str = "backend/app/ml/encoders.pkl"
    FEATURE_COLS_PATH: str = "backend/app/ml/feature_cols.pkl"

    # Data paths
    WEATHER_DATA: str = "backend/app/data/weather_data.csv"
    POLLUTION_DATA: str = "backend/app/data/pollution_data.csv"
    DISEASE_DATA: str = "backend/app/data/disease_data.csv"
    MERGED_DATA: str = "backend/app/data/final_merged_dataset.csv"

    # CORS
    ALLOWED_ORIGINS: list = ["*"]

    # App behaviour
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"


settings = Settings()
