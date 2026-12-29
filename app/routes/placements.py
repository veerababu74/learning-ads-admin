"""What the course pages show. Open to every visitor."""

from fastapi import APIRouter
from sqlalchemy import select

from app.database import Db
from app.models import Ad, Donation, Invite
from app.schemas import (
    AdPublic,
    App,
    DonationIn,
    DonationPublic,
    InviteIn,
    InvitePublic,
    Placements,
)

router = APIRouter(prefix="/v1/placements")


@router.get("")
def get_placements(db: Db, app: App | None = None) -> Placements:
    """Active advertisements of one app, the donation box and the invitation."""
    shown = select(Ad).where(Ad.active, Ad.app.is_(None) | (Ad.app == app)).order_by(Ad.id)
    donation = db.get(Donation, 1) or DonationIn()
    invite = db.get(Invite, 1) or InviteIn()
    return Placements(
        ads=[AdPublic.model_validate(ad, extra="ignore") for ad in db.scalars(shown)],
        donation=DonationPublic.model_validate(donation, extra="ignore")
        if donation.active
        else None,
        invite=InvitePublic.model_validate(invite, extra="ignore") if invite.active else None,
    )
