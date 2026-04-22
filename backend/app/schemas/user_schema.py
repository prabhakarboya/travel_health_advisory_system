from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class UserRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, example="Ravi Kumar")
    email: EmailStr = Field(..., example="ravi@example.com")
    password: str = Field(..., min_length=6, example="securepass123")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Ravi Kumar",
                "email": "ravi@example.com",
                "password": "securepass123"
            }
        }


class UserLoginRequest(BaseModel):
    email: EmailStr = Field(..., example="ravi@example.com")
    password: str = Field(..., example="securepass123")


class UserResponse(BaseModel):
    message: str
    user_id: str

    class Config:
        json_schema_extra = {
            "example": {
                "message": "User registered successfully",
                "user_id": "64abc123def456"
            }
        }


class UserProfileResponse(BaseModel):
    user_id: str
    name: str
    email: str
    message: Optional[str] = None
