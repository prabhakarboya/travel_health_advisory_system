from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "travel_health_db")

try:
    client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
    # Verify connection
    client.admin.command("ping")
    print("✅ MongoDB Connected Successfully")
except ConnectionFailure as e:
    print(f"❌ MongoDB Connection Failed: {e}")
    client = None

db = client[DB_NAME] if client else None

# Collections
user_collection = db["users"] if db is not None else None
trip_collection = db["trips"] if db is not None else None
