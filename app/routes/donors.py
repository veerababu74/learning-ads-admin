"""What donors tell about themselves. Visitors send it, the admin reads it."""

from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

from app.database import Db
from app.mail import tell_admin
from app.models import Donor
from app.schemas import DonorIn, DonorOut
from app.security import allow_visitor_form, limit_messages, require_admin

router = APIRouter(prefix="/v1/donors")
router.options("", status_code=204)(allow_visitor_form)


@router.post("", status_code=204)
def create_donor(body: DonorIn, request: Request, db: Db) -> None:
    """Keep the name, email and message of a donor and tell the admin by email."""
    limit_messages(request.app.state.donor_times)
    db.add(Donor(**body.model_dump(exclude={"website"}), created_at=datetime.now(UTC)))
    db.commit()
    # Not a background task: Vercel may stop the server after the answer.
    tell_admin(
        request.app.state.settings,
        "donor",
        body.name,
        body.email,
        body.page,
        # Anybody can fill in the form.
        f"{body.message}\n\nPlease check in your payment app that the donation arrived.",
    )


@router.get("", dependencies=[Depends(require_admin)])
def list_donors(db: Db) -> list[DonorOut]:
    """The newest donors."""
    # shortcut: shows 200, add paging when there are more
    newest = select(Donor).order_by(Donor.id.desc()).limit(200)
    return [DonorOut.model_validate(donor) for donor in db.scalars(newest)]


@router.delete("/{donor_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_donor(donor_id: int, db: Db) -> None:
    """Remove a donor."""
    donor = db.get(Donor, donor_id)
    if donor is None:
        raise HTTPException(404, "This donor no longer exists")
    db.delete(donor)
    db.commit()
