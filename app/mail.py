"""Email to the admin about a new advertiser or donor."""

import logging
import re
import smtplib
from email.message import EmailMessage

from app.config import Settings

logger = logging.getLogger("ads_admin")


def tell_admin(
    settings: Settings, kind: str, name: str, contact: str, page: str, message: str
) -> None:
    """Send what a visitor wrote through Gmail. Does nothing until the MAIL_ settings are filled in."""
    # Google shows the app password in four groups, and people copy the spaces too.
    password = "".join(settings.mail_password.get_secret_value().split())
    if not (settings.mail_from and settings.mail_to and password):
        return
    mail = EmailMessage()
    mail["Subject"] = f"New {kind}: " + " ".join(name.split())
    mail["From"] = settings.mail_from
    mail["To"] = settings.mail_to
    # The contact can also be a phone number.
    if re.fullmatch(r"[\w.+-]+@[\w.-]+\w", contact, re.ASCII):
        mail["Reply-To"] = contact
    mail.set_content(f"Name: {name}\nContact: {contact}\nPage: {page}\n\n{message}\n")
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", timeout=10) as server:
            server.login(settings.mail_from, password)
            server.send_message(mail)
    except OSError:
        # The message is already saved for the admin page. SMTP errors are OSErrors too.
        logger.exception("The email about a new %s was not sent", kind)
