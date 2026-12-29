"""What the server receives and answers, with its limits."""

from datetime import UTC, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

# The sites in sites.json. static/admin.js holds their titles.
App = Literal[
    "portal",
    "python-visual",
    "sql-visual",
    "mongo-visual",
    "fastapi-visual",
    "queue-visual",
    "python-concurrency-visual",
    "ml-visual",
    "rag-visual",
    "agents-visual",
    "multiagents-visual",
    "agentic-visual",
    "system-visual",
]


ImageUrl = Annotated[str, Field(max_length=500, pattern=r"^https://\S+$")]


WebLink = Annotated[str, Field(max_length=500, pattern=r"^https?://\S+$")]


Email = Annotated[str, Field(max_length=200, pattern=r"^[\w.+-]+@[\w-]+(\.[\w-]+)+$")]


PayLink = Annotated[str, Field(max_length=500, pattern=r"^(https://|upi://pay\?)\S+$")]


class Schema(BaseModel):
    """Rejects unknown fields and reads values from table rows."""

    model_config = ConfigDict(extra="forbid", from_attributes=True, str_strip_whitespace=True)


class AdPublic(Schema):
    """What visitors receive for one advertisement."""

    slot: int = Field(ge=1, le=9)
    title: str = Field(min_length=1, max_length=80)
    text: str = Field(default="", max_length=300)
    image_url: ImageUrl | None = None
    link_url: WebLink | None = None


class AdIn(AdPublic):
    """What the admin sends for one advertisement."""

    app: App | None = None
    active: bool = True


class AdOut(AdIn):
    """A stored advertisement, for the admin."""

    id: int


class DonationPublic(Schema):
    """What visitors receive for the donation box."""

    title: str = Field(default="Keep this free for the next learner", min_length=1, max_length=80)
    message: str = Field(
        default=(
            "Someone is opening this page tonight with a dream of a better job, "
            "and no money for a course.\n\n"
            "You can help keep every lesson free for them. "
            "Even the price of a cup of tea matters."
        ),
        max_length=500,
    )
    qr_url: ImageUrl | None = None
    link_url: PayLink | None = None


class DonationIn(DonationPublic):
    """The whole donation box, for the admin."""

    active: bool = True


class InvitePublic(Schema):
    """What visitors see in an empty place."""

    title: str = Field(default="Advertise here", min_length=1, max_length=80)
    text: str = Field(
        default="Show your product or service to people who are learning on this page.",
        max_length=300,
    )
    email: Email | None = None


class InviteIn(InvitePublic):
    """The whole invitation, for the admin."""

    active: bool = True


class InquiryIn(Schema):
    """What an interested advertiser sends."""

    name: str = Field(min_length=1, max_length=100)
    contact: str = Field(min_length=5, max_length=200)
    message: str = Field(min_length=1, max_length=2000)
    page: str = Field(default="", max_length=200)
    website: str = Field(default="", max_length=0, description="Hidden field that only bots fill")


class DonorIn(Schema):
    """What a donor sends."""

    name: str = Field(min_length=1, max_length=100)
    email: Email
    message: str = Field(default="", max_length=1000)
    page: str = Field(default="", max_length=200)
    website: str = Field(default="", max_length=0, description="Hidden field that only bots fill")


class Received(Schema):
    """What the admin sees of everything that visitors send."""

    id: int
    name: str
    message: str
    page: str
    created_at: datetime

    @field_validator("created_at")
    @classmethod
    def in_utc(cls, value: datetime) -> datetime:
        """SQLite forgets the time zone, and the browser would show the wrong hour."""
        return value if value.tzinfo else value.replace(tzinfo=UTC)


class InquiryOut(Received):
    """A message from an advertiser, for the admin."""

    contact: str


class DonorOut(Received):
    """A donor, for the admin."""

    email: str


class Placements(Schema):
    """Everything a course page shows."""

    ads: list[AdPublic]
    donation: DonationPublic | None
    invite: InvitePublic | None


class Login(Schema):
    """Login details."""

    username: str = Field(max_length=100)
    password: str = Field(max_length=200)


class ImageOut(Schema):
    """Address of an uploaded image."""

    url: str
