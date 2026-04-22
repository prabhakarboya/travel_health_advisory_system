from fastapi import APIRouter, HTTPException

from backend.app.schemas.user_schema import (
    UserRegisterRequest,
    UserLoginRequest,
    UserResponse,
    UserProfileResponse
)
from backend.app.database.user_collection import (
    create_user,
    get_user_by_email,
    get_user_by_id
)
from backend.app.utils.helpers import hash_password, verify_password

router = APIRouter()


# ----------------------------
# Register
# ----------------------------
@router.post(
    "/register",
    response_model=UserResponse,
    summary="Register a new user"
)
def register_user(user: UserRegisterRequest):
    """
    Creates a new user account.
    Password is hashed before storing — never stored as plain text.
    """
    existing = get_user_by_email(user.email)

    if existing:
        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists"
        )

    hashed_pw = hash_password(user.password)

    user_data = {
        "name": user.name,
        "email": user.email,
        "password": hashed_pw
    }

    user_id = create_user(user_data)

    return {
        "message": "User registered successfully",
        "user_id": user_id
    }


# ----------------------------
# Login
# ----------------------------
@router.post(
    "/login",
    response_model=UserResponse,
    summary="Login with email and password"
)
def login_user(user: UserLoginRequest):
    """
    Authenticates user with email + password.
    Returns user_id on success.
    """
    db_user = get_user_by_email(user.email)

    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="No account found with this email"
        )

    if not verify_password(user.password, db_user["password"]):
        raise HTTPException(
            status_code=401,
            detail="Incorrect password"
        )

    return {
        "message": "Login successful",
        "user_id": str(db_user["_id"])
    }


# ----------------------------
# Get Profile
# ----------------------------
@router.get(
    "/profile/{user_id}",
    response_model=UserProfileResponse,
    summary="Get user profile by ID"
)
def get_profile(user_id: str):
    """
    Returns user profile information.
    Uses ObjectId conversion internally (bug fixed in user_collection.py).
    """
    user = get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "user_id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"]
    }
