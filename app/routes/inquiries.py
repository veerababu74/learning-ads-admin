"""Messages from advertisers. Visitors send them, the admin reads them."""

from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

from app.database import Db
from app.mail import tell_admin
from app.models import Inquiry
from app.schemas import InquiryIn, InquiryOut
from app.security import allow_visitor_form, limit_messages, require_admin

router = APIRouter(prefix="/v1/inquiries")
router.options("", status_code=204)(allow_visitor_form)


@router.post("", status_code=204)
def create_inquiry(body: InquiryIn, request: Request, db: Db) -> None:
    """Keep a message from an interested advertiser and tell the admin by email."""
    limit_messages(request.app.state.inquiry_times)
    db.add(Inquiry(**body.model_dump(exclude={"website"}), created_at=datetime.now(UTC)))
    db.commit()
    # Not a background task: Vercel may stop the server after the answer.
    tell_admin(
        request.app.state.settings,
        "advertiser",
        body.name,
        body.contact,
        body.page,
        body.message,
    )


@router.get("", dependencies=[Depends(require_admin)])
def list_inquiries(db: Db) -> list[InquiryOut]:
    """The newest messages from advertisers."""
    # shortcut: shows 200, delete old ones to see more
    newest = select(Inquiry).order_by(Inquiry.id.desc()).limit(200)
    return [InquiryOut.model_validate(inquiry) for inquiry in db.scalars(newest)]


@router.delete("/{inquiry_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_inquiry(inquiry_id: int, db: Db) -> None:
    """Remove a message."""
    inquiry = db.get(Inquiry, inquiry_id)
    if inquiry is None:
        raise HTTPException(404, "This message no longer exists")
    db.delete(inquiry)
    db.commit()
