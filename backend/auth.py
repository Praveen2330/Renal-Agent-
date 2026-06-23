from fastapi import Request, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import httpx
import os
from backend.database import get_db
from backend.models.user import User
from backend.config import config

security = HTTPBearer(auto_error=False)

class UserStub:
    """Represents a verified Clerk user."""
    def __init__(self, id: str, email: str, clerk_id: str):
        self.id = id          # PostgreSQL UUID
        self.email = email
        self.clerk_id = clerk_id

async def verify_clerk_token(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db = Depends(get_db),
) -> UserStub:
    """
    Verifies a Clerk JWT token by calling Clerk's /oauth/userinfo endpoint,
    then looks up (or creates) the user in PostgreSQL.
    """
    if not credentials:
        raise HTTPException(status_code=401, detail="Authorization header missing")

    token = credentials.credentials

    # Call Clerk to validate the token and get user info
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(
                "https://api.clerk.com/v1/me",
                headers={"Authorization": f"Bearer {token}"},
                timeout=5,
            )
        except httpx.RequestError:
            raise HTTPException(status_code=503, detail="Could not reach Clerk auth server")

    if resp.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    clerk_data = resp.json()
    clerk_id = clerk_data.get("id")
    email = (clerk_data.get("email_addresses") or [{}])[0].get("email_address", "")
    name = f"{clerk_data.get('first_name', '')} {clerk_data.get('last_name', '')}".strip()

    # Look up or create user in PostgreSQL
    user = db.query(User).filter(User.clerk_id == clerk_id).first()
    if not user:
        user = User(clerk_id=clerk_id, email=email, name=name)
        db.add(user)
        db.commit()
        db.refresh(user)

    return UserStub(id=str(user.id), email=user.email, clerk_id=user.clerk_id)
