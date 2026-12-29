"""Database tables."""

from datetime import datetime

from sqlalchemy import DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Ad(Base):
    """One advertisement in one of the nine places of a page."""

    __tablename__ = "ads"

    id: Mapped[int] = mapped_column(primary_key=True)
    app: Mapped[str | None] = mapped_column(String(40))
    """The app that shows it; empty means every app."""
    slot: Mapped[int]
    title: Mapped[str] = mapped_column(String(80))
    text: Mapped[str] = mapped_column(String(300))
    image_url: Mapped[str | None] = mapped_column(String(500))
    link_url: Mapped[str | None] = mapped_column(String(500))
    active: Mapped[bool]


class Donation(Base):
    """The donation box. The table holds one row, with id 1."""

    __tablename__ = "donation"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(80))
    message: Mapped[str] = mapped_column(String(500))
    qr_url: Mapped[str | None] = mapped_column(String(500))
    link_url: Mapped[str | None] = mapped_column(String(500))
    active: Mapped[bool]


class Invite(Base):
    """The "Advertise here" text for empty places. The table holds one row, with id 1."""

    __tablename__ = "invite"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(80))
    text: Mapped[str] = mapped_column(String(300))
    email: Mapped[str | None] = mapped_column(String(200))
    active: Mapped[bool]


class Donor(Base):
    """What somebody wrote after a donation."""

    __tablename__ = "donors"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(200))
    message: Mapped[str] = mapped_column(String(1000))
    page: Mapped[str] = mapped_column(String(200))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Inquiry(Base):
    """A message from somebody who wants to advertise."""

    __tablename__ = "inquiries"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    contact: Mapped[str] = mapped_column(String(200))
    message: Mapped[str] = mapped_column(String(2000))
    page: Mapped[str] = mapped_column(String(200))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
