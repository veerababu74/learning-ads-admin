"""The donation box, for the admin."""

from fastapi import APIRouter, Depends

from app.database import Db
from app.images import DiscardImage
from app.models import Donation
from app.schemas import DonationIn
from app.security import require_admin

router = APIRouter(prefix="/v1/donation", dependencies=[Depends(require_admin)])


@router.get("")
def get_donation(db: Db) -> DonationIn:
    """The donation box as saved, or the standard message."""
    donation = db.get(Donation, 1)
    return DonationIn.model_validate(donation, extra="ignore") if donation else DonationIn()


@router.put("")
def replace_donation(body: DonationIn, db: Db, discard: DiscardImage) -> DonationIn:
    """Save the donation box. A QR code it no longer shows is deleted."""
    old = db.get(Donation, 1)
    old_image = old.qr_url if old else None
    db.merge(Donation(id=1, **body.model_dump()))
    db.commit()
    discard(old_image)
    return body
