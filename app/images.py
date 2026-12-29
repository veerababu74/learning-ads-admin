"""Image storage in Cloudinary."""

import logging
import re
from collections.abc import Callable
from typing import Annotated

import cloudinary.exceptions
import cloudinary.uploader
from fastapi import Depends, Request
from sqlalchemy import select

from app.config import Settings
from app.database import Db
from app.models import Ad, Donation

logger = logging.getLogger("ads_admin")
FOLDER = "learning-portal"


class CloudinaryImages:
    """Stores and deletes images in one folder of a Cloudinary account."""

    def __init__(self, settings: Settings) -> None:
        self._account = {
            "cloud_name": settings.cloudinary_cloud_name,
            "api_key": settings.cloudinary_api_key,
            "api_secret": settings.cloudinary_api_secret.get_secret_value(),
            "timeout": 30,
        }

    def upload(self, data: bytes) -> str:
        """Store an image and return its address."""
        result = cloudinary.uploader.upload(
            data,
            folder=FOLDER,
            allowed_formats=["jpg", "png", "webp", "gif"],
            **self._account,
        )
        # Smaller, modern formats keep the free Cloudinary allowance from running out.
        return str(result["secure_url"]).replace(
            "/upload/", "/upload/f_auto,q_auto,c_limit,w_1200/", 1
        )

    def delete(self, url: str) -> None:
        """Delete an image that upload() stored. Other addresses are left alone."""
        start = (
            f"https://res.cloudinary.com/{self._account['cloud_name']}/image/upload/"
        )
        name = re.search(rf"/({FOLDER}/[\w-]+)\.\w+$", url)
        if not url.startswith(start) or not name:
            return
        try:
            cloudinary.uploader.destroy(name[1], invalidate=True, **self._account)
        except cloudinary.exceptions.Error:
            # The ad itself is already saved, so the leftover image is only worth a note.
            logger.exception("Cloudinary did not delete %s", name[1])


def image_cleaner(request: Request, db: Db) -> Callable[[str | None], None]:
    """Give a function that deletes an image, unless an ad or the donation box still shows it."""

    def discard(url: str | None) -> None:
        used = [
            select(Ad.id).where(Ad.image_url == url),
            select(Donation.id).filter_by(qr_url=url),
        ]
        if url and not any(db.scalars(query).first() for query in used):
            # Not a background task: Vercel may stop the server after the answer.
            request.app.state.images.delete(url)

    return discard


DiscardImage = Annotated[Callable[[str | None], None], Depends(image_cleaner)]
