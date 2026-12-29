"""Login check and browser protections."""

from fastapi import HTTPException, Request, Response
from starlette.middleware.base import RequestResponseEndpoint

# Course sites use these without cookies. The login cookie never travels from another site, so
# the admin list on /v1/inquiries stays closed to them.
PUBLIC_PATHS = {"/v1/placements", "/v1/inquiries"}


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


async def add_security_headers(request: Request, call_next: RequestResponseEndpoint) -> Response:
    """Add the browser protections to every answer."""
    response = await call_next(request)
    response.headers.update(SECURITY_HEADERS)
    if request.url.path in PUBLIC_PATHS:
        response.headers["Access-Control-Allow-Origin"] = "*"
    return response
