"""Messages from advertisers. Visitors send them, the admin reads them."""

import time
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import select

from app.database import Db
from app.models import Inquiry
from app.schemas import InquiryIn, InquiryOut
from app.security import require_admin

MAX_INQUIRIES_PER_HOUR = 30


router = APIRouter(prefix="/v1/inquiries")


@router.options("", status_code=204)
def allow_inquiries(response: Response) -> None:
    """Let browsers on the course sites send the contact form."""
    response.headers["Access-Control-Allow-Headers"] = "content-type"
    response.headers["Access-Control-Max-Age"] = "86400"


@router.post("", status_code=204)
def create_inquiry(body: InquiryIn, request: Request, db: Db) -> None:
    """Keep a message from an interested advertiser."""
    # shortcut: one limit for all visitors, count per address when real messages get refused
    recent: list[float] = request.app.state.inquiry_times
    recent[:] = [at for at in recent if time.monotonic() - at < 60 * 60]
    if len(recent) >= MAX_INQUIRIES_PER_HOUR:
        raise HTTPException(429, "Too many messages right now. Please try again in an hour.")
    recent.append(time.monotonic())
    db.add(Inquiry(**body.model_dump(exclude={"website"}), created_at=datetime.now(UTC)))
    db.commit()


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
