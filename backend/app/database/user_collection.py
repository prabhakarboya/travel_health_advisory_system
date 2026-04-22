from bson import ObjectId
from bson.errors import InvalidId
from backend.app.database.db import user_collection


def create_user(user_data: dict) -> str:
    """
    Insert new user into DB.
    Returns inserted document ID as string.
    """
    result = user_collection.insert_one(user_data)
    return str(result.inserted_id)


def get_user_by_email(email: str) -> dict | None:
    """
    Find user by email address.
    Returns user document or None.
    """
    user = user_collection.find_one({"email": email})
    return user


def get_user_by_id(user_id: str) -> dict | None:
    """
    Find user by MongoDB ObjectId string.
    Returns user document or None.
    BUG FIX: Must wrap user_id with ObjectId() — raw string never matches _id.
    """
    try:
        user = user_collection.find_one({"_id": ObjectId(user_id)})
        return user
    except InvalidId:
        return None


def update_user(user_id: str, update_data: dict) -> bool:
    """
    Update user fields by ID.
    Returns True if a document was modified.
    """
    try:
        result = user_collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        return result.modified_count > 0
    except InvalidId:
        return False


def delete_user(user_id: str) -> bool:
    """
    Delete user by ID.
    Returns True if deleted.
    """
    try:
        result = user_collection.delete_one({"_id": ObjectId(user_id)})
        return result.deleted_count > 0
    except InvalidId:
        return False
