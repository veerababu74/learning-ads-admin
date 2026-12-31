"""Run with: python -m pytest ads-admin -q"""

import json
import re
import smtplib
from collections.abc import Iterator
from email.message import EmailMessage
from pathlib import Path
from typing import ClassVar, Self, get_args

import cloudinary.exceptions
import pytest
from argon2 import PasswordHasher
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.config import Settings
from app.images import CloudinaryImages
from app.main import create_app
from app.routes.images import MAX_IMAGE_BYTES
from app.routes.session import MAX_FAILED_LOGINS
from app.schemas import App
from app.security import MAX_MESSAGES_PER_HOUR

LOGIN = {"username": "tester", "password": "only-for-tests"}
AD = {"slot": 1, "title": "Book sale", "text": "Half price", "image_url": None}
AD |= {"link_url": "https://example.com/books", "active": True}


class FakeImages(CloudinaryImages):
    def __init__(self) -> None:
        self.deleted: list[str] = []

    def upload(self, data: bytes) -> str:
        if data == b"not an image":
            raise cloudinary.exceptions.BadRequest("Invalid image file")
        if data == b"broken":
            raise cloudinary.exceptions.AuthorizationRequired("secret detail")
        return "https://res.cloudinary.com/demo/image/upload/a.png"

    def delete(self, url: str) -> None:
        self.deleted.append(url)


def settings_for(tmp_path: Path) -> Settings:
    return Settings(
        _env_file=None,
        database_url=f"sqlite:///{tmp_path / 'test.db'}",
        admin_username=LOGIN["username"],
        admin_password_hash=PasswordHasher(1, 8, 1).hash(LOGIN["password"]),
        session_secret="x" * 40,
        cloudinary_cloud_name="demo",
        cloudinary_api_key="k",
        cloudinary_api_secret="s",
    )


@pytest.fixture
def images() -> FakeImages:
    return FakeImages()


@pytest.fixture
def visitor(tmp_path: Path, images: FakeImages) -> Iterator[TestClient]:
    app = create_app(settings_for(tmp_path), images)
    with TestClient(app, base_url="https://testserver") as client:
        yield client


@pytest.fixture
def admin(visitor: TestClient) -> TestClient:
    assert visitor.post("/v1/session", json=LOGIN).status_code == 204
    return visitor


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/v1/ads"),
        ("POST", "/v1/ads"),
        ("PUT", "/v1/ads/1"),
        ("DELETE", "/v1/ads/1"),
        ("GET", "/v1/donation"),
        ("PUT", "/v1/donation"),
        ("GET", "/v1/invite"),
        ("PUT", "/v1/invite"),
        ("GET", "/v1/inquiries"),
        ("DELETE", "/v1/inquiries/1"),
        ("GET", "/v1/donors"),
        ("DELETE", "/v1/donors/1"),
        ("POST", "/v1/images"),
        ("DELETE", "/v1/session"),
    ],
)
def test_admin_paths_need_a_login(visitor: TestClient, method: str, path: str) -> None:
    assert visitor.request(method, path).status_code == 401


def test_wrong_login_is_refused_and_then_blocked(visitor: TestClient) -> None:
    wrong = [LOGIN | {"password": "no"}, LOGIN | {"username": "né"}]
    for attempt in range(MAX_FAILED_LOGINS):
        assert visitor.post("/v1/session", json=wrong[attempt % 2]).status_code == 401
    assert visitor.post("/v1/session", json=LOGIN).status_code == 429


def test_login_cookie_is_protected_and_logout_ends_it(visitor: TestClient) -> None:
    cookie = visitor.post("/v1/session", json=LOGIN).headers["set-cookie"].lower()
    assert "httponly" in cookie and "secure" in cookie and "samesite=strict" in cookie
    assert visitor.delete("/v1/session").status_code == 204
    assert visitor.get("/v1/ads").status_code == 401


def test_visitors_see_only_active_ads(admin: TestClient) -> None:
    created = admin.post("/v1/ads", json=AD)
    assert created.status_code == 201
    path = created.headers["location"]
    admin.post("/v1/ads", json=AD | {"active": False, "title": "Hidden"})

    public = admin.get("/v1/placements")
    assert public.headers["access-control-allow-origin"] == "*"
    shown = {name: value for name, value in AD.items() if name != "active"}
    assert public.json()["ads"] == [shown]
    assert "access-control-allow-origin" not in admin.get("/v1/ads").headers

    assert admin.put(path, json=AD | {"slot": 9}).json()["slot"] == 9
    assert admin.delete(path).status_code == 204
    assert admin.get("/v1/placements").json()["ads"] == []
    assert [ad["title"] for ad in admin.get("/v1/ads").json()] == ["Hidden"]
    assert admin.delete(path).status_code == 404
    assert admin.put(path, json=AD).status_code == 404


@pytest.mark.parametrize(
    "change",
    [
        {"slot": 10},
        {"app": "other-site"},
        {"title": "  "},
        {"link_url": "javascript:alert(1)"},
        {"image_url": "http://example.com/a.png"},
        {"id": 7},
    ],
)
def test_bad_ads_are_refused(admin: TestClient, change: dict[str, object]) -> None:
    assert admin.post("/v1/ads", json=AD | change).status_code == 422


def test_each_app_shows_its_own_ads_and_the_general_ones(admin: TestClient) -> None:
    for title, app in (
        ("Everywhere", None),
        ("Bank", "fastapi-visual"),
        ("GPU", "ml-visual"),
    ):
        saved = admin.post("/v1/ads", json=AD | {"title": title, "app": app})
        assert saved.json()["app"] == app

    def titles(query: str) -> list[str]:
        return [ad["title"] for ad in admin.get(f"/v1/placements{query}").json()["ads"]]

    assert titles("?app=fastapi-visual") == ["Everywhere", "Bank"]
    assert titles("?app=ml-visual") == ["Everywhere", "GPU"]
    assert titles("?app=sql-visual") == titles("") == ["Everywhere"]
    assert admin.get("/v1/placements?app=other-site").status_code == 422


def test_app_names_are_the_same_everywhere() -> None:
    here = Path(__file__).parent
    in_page = re.findall(
        r'^  \["([a-z-]+)", ', (here / "app/static/admin.js").read_text("utf8"), re.M
    )
    assert list(get_args(App)) == in_page
    # The list of sites is in the Learning Portal project, next to this folder.
    if (sites := here.parent / "sites.json").exists():
        assert in_page == [
            name
            for name in json.loads(sites.read_text("utf8"))
            if name not in {"server", "adsense"}
        ]


def test_donation_box(admin: TestClient) -> None:
    standard = admin.get("/v1/donation").json()
    assert standard["message"]
    assert standard["qr_url"] is None
    assert admin.get("/v1/placements").json()["donation"]["title"] == standard["title"]
    box = {"title": "Thank you", "message": "Buy me a tea", "active": True}
    box |= {
        "qr_url": "https://example.com/qr.png",
        "link_url": "upi://pay?pa=test@bank",
    }
    assert admin.put("/v1/donation", json=box).status_code == 200
    assert admin.get("/v1/donation").json() == box
    assert admin.get("/v1/placements").json()["donation"]["link_url"] == box["link_url"]

    assert admin.put("/v1/donation", json=box | {"active": False}).status_code == 200
    assert admin.get("/v1/placements").json()["donation"] is None
    assert (
        admin.put("/v1/donation", json=box | {"link_url": "data:x"}).status_code == 422
    )


def test_invitation_has_a_standard_text_and_can_change(admin: TestClient) -> None:
    standard = admin.get("/v1/invite").json()
    assert standard["title"] == "Advertise here"
    assert admin.get("/v1/placements").json()["invite"]["title"] == "Advertise here"

    changed = standard | {"title": "Your product here", "email": "ads@example.com"}
    assert admin.put("/v1/invite", json=changed).json() == changed
    assert admin.get("/v1/placements").json()["invite"]["email"] == "ads@example.com"
    bad_email = changed | {"email": "a@example.com?bcc=b@example.com"}
    assert admin.put("/v1/invite", json=bad_email).status_code == 422

    admin.put("/v1/invite", json=changed | {"active": False})
    assert admin.get("/v1/placements").json()["invite"] is None


def test_advertiser_message_reaches_the_admin(admin: TestClient) -> None:
    note = {
        "name": "Asha",
        "contact": "asha@example.com",
        "message": "Price?",
        "page": "SQL",
    }
    sent = admin.post("/v1/inquiries", json=note)
    assert sent.status_code == 204
    assert sent.headers["access-control-allow-origin"] == "*"
    assert (
        admin.options("/v1/inquiries").headers["access-control-allow-headers"]
        == "content-type"
    )

    (saved,) = admin.get("/v1/inquiries").json()
    assert saved["created_at"].endswith("Z")
    assert note.items() <= saved.items()
    assert admin.delete(f"/v1/inquiries/{saved['id']}").status_code == 204
    assert admin.delete(f"/v1/inquiries/{saved['id']}").status_code == 404

    for change in (
        {"message": " "},
        {"contact": "x"},
        {"website": "https://spam.example"},
    ):
        assert admin.post("/v1/inquiries", json=note | change).status_code == 422


def test_too_many_messages_are_refused(visitor: TestClient) -> None:
    note = {"name": "Asha", "contact": "asha@example.com", "message": "Price?"}
    for _ in range(MAX_MESSAGES_PER_HOUR):
        assert visitor.post("/v1/inquiries", json=note).status_code == 204
    assert visitor.post("/v1/inquiries", json=note).status_code == 429
    donor = {"name": "Ravi", "email": "ravi@example.com"}
    assert visitor.post("/v1/donors", json=donor).status_code == 204


def test_donor_details_reach_the_admin(admin: TestClient) -> None:
    donor = {
        "name": "Ravi",
        "email": "ravi@example.com",
        "message": "Good luck!",
        "page": "SQL",
    }
    sent = admin.post("/v1/donors", json=donor)
    assert sent.status_code == 204
    assert sent.headers["access-control-allow-origin"] == "*"
    asked = admin.options("/v1/donors")
    assert asked.headers["access-control-allow-headers"] == "content-type"

    (saved,) = admin.get("/v1/donors").json()
    assert saved["created_at"].endswith("Z")
    assert donor.items() <= saved.items()
    assert admin.delete(f"/v1/donors/{saved['id']}").status_code == 204
    assert admin.delete(f"/v1/donors/{saved['id']}").status_code == 404

    for change in (
        {"name": " "},
        {"email": "ravi"},
        {"website": "https://spam.example"},
    ):
        assert admin.post("/v1/donors", json=donor | change).status_code == 422


class FakeGmail:
    """Stands in for smtplib.SMTP_SSL and keeps what was sent."""

    sent: ClassVar[list[EmailMessage]] = []
    logins: ClassVar[list[tuple[str, str]]] = []

    def __init__(self, host: str, timeout: int) -> None:
        assert (host, timeout) == ("smtp.gmail.com", 10)

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *_: object) -> None: ...

    def login(self, name: str, password: str) -> None:
        if password == "wrong":
            raise smtplib.SMTPAuthenticationError(535, b"no")
        self.logins.append((name, password))

    def send_message(self, mail: EmailMessage) -> None:
        self.sent.append(mail)


@pytest.mark.parametrize("password", ["abcd efgh\xa0ijkl mnop", "wrong", ""])
def test_admin_gets_an_email_about_advertisers_and_donors(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, password: str
) -> None:
    monkeypatch.setattr("smtplib.SMTP_SSL", FakeGmail)
    monkeypatch.setattr(FakeGmail, "sent", [])
    monkeypatch.setattr(FakeGmail, "logins", [])
    mail = {"mail_from": "from@example.com", "mail_to": "to@example.com"}
    settings = settings_for(tmp_path).model_copy(
        update=mail | {"mail_password": SecretStr(password)}
    )
    note = {
        "name": "Asha\nBcc: x@example.com",
        "contact": "asha@example.com",
        "message": "Price? ₹",
    }
    with TestClient(
        create_app(settings, FakeImages()), base_url="https://testserver"
    ) as client:
        # The visitor's message is saved, whatever happens to the email.
        assert client.post("/v1/inquiries", json=note).status_code == 204
        assert (
            client.post(
                "/v1/inquiries", json=note | {"contact": "98765 43210"}
            ).status_code
            == 204
        )
        donor = {"name": "Ravi", "email": "ravi@example.com", "message": "Good luck!"}
        assert client.post("/v1/donors", json=donor).status_code == 204
        client.post("/v1/session", json=LOGIN)
        assert len(client.get("/v1/inquiries").json()) == 2
        assert len(client.get("/v1/donors").json()) == 1

    if not password.startswith("abcd"):
        assert FakeGmail.sent == []
        return
    assert FakeGmail.logins[0] == ("from@example.com", "abcdefghijklmnop")
    first, second, third = FakeGmail.sent
    assert (first["From"], first["To"]) == ("from@example.com", "to@example.com")
    assert first["Subject"] == "New advertiser: Asha Bcc: x@example.com"
    assert first["Bcc"] is None
    assert first["Reply-To"] == "asha@example.com"
    assert "Price? ₹" in first.get_content()
    assert second["Reply-To"] is None
    assert "98765 43210" in second.get_content()
    assert (third["Subject"], third["Reply-To"]) == ("New donor: Ravi", "ravi@example.com")
    assert "Good luck!" in third.get_content()


def test_image_upload(admin: TestClient) -> None:
    saved = admin.post("/v1/images", content=b"png bytes")
    assert saved.status_code == 201
    assert saved.json()["url"].startswith("https://")
    assert admin.post("/v1/images", content=b"").status_code == 422
    assert admin.post("/v1/images", content=b"not an image").status_code == 422
    assert (
        admin.post("/v1/images", content=b"x" * (MAX_IMAGE_BYTES + 1)).status_code
        == 413
    )
    failed = admin.post("/v1/images", content=b"broken")
    assert failed.status_code == 502
    assert "secret detail" not in failed.text


def test_admin_page_is_served(visitor: TestClient) -> None:
    page = visitor.get("/")
    assert page.status_code == 200
    assert "frame-ancestors 'none'" in page.headers["content-security-policy"]
    assert visitor.get("/static/admin.js").status_code == 200


def test_unused_images_are_deleted(admin: TestClient, images: FakeImages) -> None:
    one, two, three = (f"https://res.cloudinary.com/demo/{name}.png" for name in "abc")
    first = admin.post("/v1/ads", json=AD | {"image_url": one}).json()["id"]
    second = admin.post("/v1/ads", json=AD | {"image_url": one}).json()["id"]

    admin.put(f"/v1/ads/{first}", json=AD | {"image_url": one, "title": "New title"})
    admin.put(f"/v1/ads/{first}", json=AD | {"image_url": two})
    assert images.deleted == []  # the second ad still shows the first image
    admin.delete(f"/v1/ads/{second}")
    assert images.deleted == [one]
    admin.put(f"/v1/ads/{first}", json=AD)
    assert images.deleted == [one, two]

    box = admin.get("/v1/donation").json()
    admin.put("/v1/donation", json=box | {"qr_url": three})
    admin.put("/v1/donation", json=box | {"qr_url": three, "title": "New title"})
    assert images.deleted == [one, two]
    admin.put("/v1/donation", json=box)
    assert images.deleted == [one, two, three]


def test_only_own_images_are_deleted(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    names: list[str] = []

    def destroy(name: str, **_: object) -> None:
        names.append(name)
        raise cloudinary.exceptions.Error("down")  # must not reach the admin

    monkeypatch.setattr("cloudinary.uploader.destroy", destroy)
    store = CloudinaryImages(settings_for(tmp_path))
    for account, file in (
        ("demo", "learning-portal/a1.png"),
        ("demo", "b.png"),
        ("x", "learning-portal/c.png"),
    ):
        store.delete(
            f"https://res.cloudinary.com/{account}/image/upload/f_auto,w_1200/v1/{file}"
        )
    assert names == ["learning-portal/a1"]
