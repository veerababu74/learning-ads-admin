"""Advertisements, for the admin."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select

from app.database import Db
from app.images import DiscardImage
from app.models import Ad
from app.schemas import AdIn, AdOut
from app.security import require_admin

router = APIRouter(prefix="/v1/ads", dependencies=[Depends(require_admin)])


def find_ad(ad_id: int, db: Db) -> Ad:
    """Load the advertisement named in the path."""
    ad = db.get(Ad, ad_id)
    if ad is None:
        raise HTTPException(404, "This advertisement no longer exists")
    return ad


FoundAd = Annotated[Ad, Depends(find_ad)]


@router.get("")
def list_ads(db: Db) -> list[AdOut]:
    """All advertisements, also the ones that are switched off."""
    # shortcut: no paging, add it when there are hundreds of advertisements
    return [AdOut.model_validate(ad) for ad in db.scalars(select(Ad).order_by(Ad.slot, Ad.id))]


@router.post("", status_code=201)
def create_ad(body: AdIn, db: Db, response: Response) -> AdOut:
    """Add an advertisement."""
    ad = Ad(**body.model_dump())
    db.add(ad)
    db.commit()
    response.headers["Location"] = f"/v1/ads/{ad.id}"
    return AdOut.model_validate(ad)


@router.put("/{ad_id}")
def replace_ad(ad: FoundAd, body: AdIn, db: Db, discard: DiscardImage) -> AdOut:
    """Change an advertisement. An image it no longer shows is deleted."""
    old_image = ad.image_url
    for name, value in body.model_dump().items():
        setattr(ad, name, value)
    db.commit()
    discard(old_image)
    return AdOut.model_validate(ad)


@router.delete("/{ad_id}", status_code=204)
def delete_ad(ad: FoundAd, db: Db, discard: DiscardImage) -> None:
    """Remove an advertisement and its image."""
    old_image = ad.image_url
    db.delete(ad)
    db.commit()
    discard(old_image)
