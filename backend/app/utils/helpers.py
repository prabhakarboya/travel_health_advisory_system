import hashlib
import secrets


def hash_password(password: str) -> str:
    """
    Hash a password using SHA-256.
    In production, consider using bcrypt for stronger security.
    """
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def verify_password(input_password: str, stored_hash: str) -> bool:
    """
    Compare entered password against stored hash.
    """
    return hash_password(input_password) == stored_hash


def generate_token(length: int = 32) -> str:
    """
    Generate a secure random token (for future JWT or session use).
    """
    return secrets.token_hex(length)
