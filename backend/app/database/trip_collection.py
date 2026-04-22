from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime
from backend.app.database.db import trip_collection


def save_trip(trip_data: dict) -> str:
    """
    Save a trip prediction record to MongoDB.
    Automatically adds a timestamp.
    Returns inserted document ID as string.
    """
    trip_data["created_at"] = datetime.utcnow()
    result = trip_collection.insert_one(trip_data)
    return str(result.inserted_id)


def get_user_trips(user_id: str) -> list:
    """
    Get all trips for a specific user, newest first.
    BUG FIX: return statement was over-indented — was outside the function body.
    """
    trips = list(
        trip_collection.find(
            {"user_id": user_id}
        ).sort("created_at", -1)
    )

    # Convert ObjectId to string for JSON serialization
    for trip in trips:
        trip["_id"] = str(trip["_id"])

    return trips   # ← FIXED: now correctly inside the function


def get_trip_by_id(trip_id: str) -> dict | None:
    """
    Get a single trip by its ID.
    """
    try:
        trip = trip_collection.find_one({"_id": ObjectId(trip_id)})
        if trip:
            trip["_id"] = str(trip["_id"])
        return trip
    except InvalidId:
        return None


def delete_trip(trip_id: str) -> bool:
    """
    Delete a trip by ID.
    """
    try:
        result = trip_collection.delete_one({"_id": ObjectId(trip_id)})
        return result.deleted_count > 0
    except InvalidId:
        return False


def get_all_trips() -> list:
    """
    Get all trips (admin use).
    """
    trips = list(trip_collection.find().sort("created_at", -1))
    for trip in trips:
        trip["_id"] = str(trip["_id"])
    return trips
