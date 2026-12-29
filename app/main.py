"""Admin server for the advertisements and the donation box shown in the courses.

The courses read ``GET /v1/placements``. Everything else needs the admin login.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.sessions import SessionMiddleware

from app.config import Settings
from app.database import create_tables, open_database
from app.images import CloudinaryImages
from app.routes import ads, donation, donors, inquiries, invite, placements, session
from app.routes import images as image_routes
from app.security import add_security_headers

STATIC = Path(__file__).parent / "static"


def create_app(settings: Settings | None = None, images: CloudinaryImages | None = None) -> FastAPI:
    """Build the server. The tests pass their own settings and image store."""
    settings = settings or Settings()  # type: ignore[call-arg]

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        await run_in_threadpool(create_tables, app.state.engine)
        yield
        app.state.engine.dispose()

    app = FastAPI(title="Ads admin", lifespan=lifespan, openapi_url=None)
    app.state.settings = settings
    app.state.engine = open_database(settings.database_url.get_secret_value())
    app.state.images = images or CloudinaryImages(settings)
    app.state.failed_logins = []
    app.state.inquiry_times = []
    app.state.donor_times = []
    app.add_middleware(
        SessionMiddleware,
        # A new password also ends every open session.
        secret_key=settings.session_secret.get_secret_value()
        + settings.admin_password_hash.get_secret_value(),
        max_age=8 * 60 * 60,
        same_site="strict",
        https_only=True,
    )
    app.middleware("http")(add_security_headers)
    for module in (
        placements,
        inquiries,
        donors,
        session,
        ads,
        donation,
        invite,
        image_routes,
    ):
        app.include_router(module.router)

    @app.get("/")
    def panel() -> FileResponse:
        """The admin page."""
        return FileResponse(STATIC / "index.html")

    app.mount("/static", StaticFiles(directory=STATIC), name="static")
    return app
