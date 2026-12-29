"""Email to the admin about a new message from an advertiser."""

import logging
import re
import smtplib
from email.message import EmailMessage

from app.config import Settings
from app.schemas import InquiryIn

logger = logging.getLogger("ads_admin")


def tell_admin(settings: Settings, inquiry: InquiryIn) -> None:
    """Send the message through Gmail. Does nothing until the three MAIL_ settings are filled in."""
    # Google shows the app password in four groups, and people copy the spaces too.
    password = "".join(settings.mail_password.get_secret_value().split())
    if not (settings.mail_from and settings.mail_to and password):
        return
    mail = EmailMessage()
    mail["Subject"] = "New advertiser: " + " ".join(inquiry.name.split())
    mail["From"] = settings.mail_from
    mail["To"] = settings.mail_to
    # The contact can also be a phone number.
    if re.fullmatch(r"[\w.+-]+@[\w.-]+\w", inquiry.contact, re.ASCII):
        mail["Reply-To"] = inquiry.contact
    mail.set_content(
        f"Name: {inquiry.name}\nContact: {inquiry.contact}\nPage: {inquiry.page}\n\n"
        f"{inquiry.message}\n"
    )
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", timeout=10) as server:
            server.login(settings.mail_from, password)
            server.send_message(mail)
    except OSError:
        # The message is already saved for the admin page. SMTP errors are OSErrors too.
        logger.exception("The email about an advertiser was not sent")
