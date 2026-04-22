from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserModel(BaseModel):
    """
    Represents a User document stored in MongoDB.
    """
    name: str
    email: EmailStr
    password: str                          # stored as SHA-256 hash
    created_at: datetime = datetime.utcnow()

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Ravi Kumar",
                "email": "ravi@example.com",
                "password": "<hashed>",
                "created_at": "2025-01-01T10:00:00"
            }
        }
