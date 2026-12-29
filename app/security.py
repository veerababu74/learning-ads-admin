"""Login check and browser protections."""

import time

from fastapi import HTTPException, Request, Response
from starlette.middleware.base import RequestResponseEndpoint

# Course sites use these without cookies. The login cookie never travels from another site, so
# the admin lists on /v1/inquiries and /v1/donors stay closed to them.
PUBLIC_PATHS = {"/v1/placements", "/v1/inquiries", "/v1/donors"}
MAX_MESSAGES_PER_HOUR = 30


SECURITY_HEADERS = {
    "Content-Security-Policy": (
        "default-src 'self'; img-src 'self' blob: data: https:; frame-ancestors 'none'"
    ),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
}


def require_admin(request: Request) -> None:
    """Stop requests without a valid login cookie."""
    if not request.session.get("admin"):
        raise HTTPException(401, "Log in first")


def allow_visitor_form(response: Response) -> None:
    """Let browsers on the course sites send a form."""
    response.headers["Access-Control-Allow-Headers"] = "content-type"
    response.headers["Access-Control-Max-Age"] = "86400"


def limit_messages(recent: list[float]) -> None:
    """Refuse a flood of messages. The list holds the times of the last hour."""
    # shortcut: one limit for all visitors, count per address when real messages get refused
    recent[:] = [at for at in recent if time.monotonic() - at < 60 * 60]
    if len(recent) >= MAX_MESSAGES_PER_HOUR:
        raise HTTPException(429, "Too many messages right now. Please try again in an hour.")
    recent.append(time.monotonic())


async def add_security_headers(request: Request, call_next: RequestResponseEndpoint) -> Response:
    """Add the browser protections to every answer."""
    response = await call_next(request)
    response.headers.update(SECURITY_HEADERS)
    if request.url.path in PUBLIC_PATHS:
        response.headers["Access-Control-Allow-Origin"] = "*"
    return response
