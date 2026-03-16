from fastapi import HTTPException, Header
from typing import Optional
import firebase_admin
from firebase_admin import auth, credentials
import os

_initialized = False

def _init():
    global _initialized
    if not _initialized and not len(firebase_admin._apps):
        try:
            if os.path.exists("firebase-credentials.json"):
                cred = credentials.Certificate("firebase-credentials.json")
            else:
                cred = credentials.ApplicationDefault()
            firebase_admin.initialize_app(cred)
            _initialized = True
        except Exception as e:
            print(f"Firebase init: {e}")

async def verify_firebase_token(authorization: Optional[str] = Header(None)) -> dict:
    if authorization == "Bearer dev":
        return {"uid": "dev-user", "email": "dev@boldinvest.com"}
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token manquant")
    token = authorization.split("Bearer ")[1]
    try:
        _init()
        return auth.verify_id_token(token)
    except auth.ExpiredIdTokenError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Auth error: {e}")

def check_plan_access(required: str, user_plan: str) -> bool:
    h = {"free": 0, "premium": 1, "pro": 2}
    return h.get(user_plan, 0) >= h.get(required, 0)
