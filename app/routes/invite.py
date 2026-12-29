"""The "Advertise here" invitation, for the admin."""

from fastapi import APIRouter, Depends

from app.database import Db
from app.models import Invite
from app.schemas import InviteIn
from app.security import require_admin

router = APIRouter(prefix="/v1/invite", dependencies=[Depends(require_admin)])


@router.get("")
def get_invite(db: Db) -> InviteIn:
    """The invitation as saved, or the standard text."""
    invite = db.get(Invite, 1)
    return InviteIn.model_validate(invite, extra="ignore") if invite else InviteIn()


@router.put("")
def replace_invite(body: InviteIn, db: Db) -> InviteIn:
    """Save the invitation."""
    db.merge(Invite(id=1, **body.model_dump()))
    db.commit()
    return body
