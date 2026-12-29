"""Image upload, for the admin."""

import logging

import cloudinary.exceptions
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.concurrency import run_in_threadpool

from app.schemas import ImageOut
from app.security import require_admin

logger = logging.getLogger("ads_admin")
# Vercel refuses requests above 4.5 MB.
MAX_IMAGE_BYTES = 4 * 1024 * 1024


router = APIRouter(prefix="/v1/images", dependencies=[Depends(require_admin)])


@router.post("", status_code=201)
async def upload_image(request: Request) -> ImageOut:
    """Store the image sent as the request body."""
    data = bytearray()
    async for chunk in request.stream():
        data += chunk
        if len(data) > MAX_IMAGE_BYTES:
            raise HTTPException(413, "The image is larger than 4 MB")
    if not data:
        raise HTTPException(422, "Choose an image first")
    try:
        url = await run_in_threadpool(request.app.state.images.upload, bytes(data))
    except cloudinary.exceptions.BadRequest as error:
        raise HTTPException(422, "Use a JPG, PNG, WebP or GIF image") from error
    except cloudinary.exceptions.Error as error:
        logger.exception("Cloudinary upload failed")
        raise HTTPException(
            502, "Cloudinary did not accept the image. Check its keys."
        ) from error
    return ImageOut(url=url)
