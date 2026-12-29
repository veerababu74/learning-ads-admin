"""Admin login and logout."""

import hmac
import time

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import APIRouter, Depends, HTTPException, Request

from app.config import Settings
from app.schemas import Login
from app.security import require_admin

MAX_FAILED_LOGINS = 20
FAILED_LOGIN_WINDOW = 15 * 60


router = APIRouter(prefix="/v1/session")


@router.post("", status_code=204)
def log_in(body: Login, request: Request) -> None:
    """Start an admin session."""
    settings: Settings = request.app.state.settings
    # shortcut: one counter for all visitors, count per address when there are several admins
    failures: list[float] = request.app.state.failed_logins
    failures[:] = [at for at in failures if time.monotonic() - at < FAILED_LOGIN_WINDOW]
    if len(failures) >= MAX_FAILED_LOGINS:
        raise HTTPException(429, "Too many wrong logins. Try again in 15 minutes.")
    name_ok = hmac.compare_digest(body.username.encode(), settings.admin_username.encode())
    try:
        PasswordHasher().verify(settings.admin_password_hash.get_secret_value(), body.password)
        password_ok = True
    except VerifyMismatchError:
        password_ok = False
    if not (name_ok and password_ok):
        failures.append(time.monotonic())
        raise HTTPException(401, "Wrong username or password")
    request.session["admin"] = True


@router.delete("", status_code=204, dependencies=[Depends(require_admin)])
def log_out(request: Request) -> None:
    """End the admin session."""
    request.session.clear()
