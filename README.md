# Ads admin

The admin page and server behind the Learning Portal courses. It holds the advertisements, the donation box and the messages from advertisers.

## What it does

- **Ads:** every page of the 13 sites has nine places. Each place can show its own ad, on one site or on all of them.
- **Donation box:** title, message, QR code and payment link.
- **Messages:** what people write in the "Advertise here" contact form. Each one can also be sent to you by email.
- **Donors:** name, email and message of people who pressed "I have donated". Each one can also be sent to you by email.
- **Images:** stored in Cloudinary, and deleted there when no ad uses them any more.

The courses read `GET /v1/placements?app=<site>` and send their two forms to `POST /v1/inquiries` and `POST /v1/donors`. Everything else needs the admin login.

## Folders

| Path | Content |
| --- | --- |
| `main.py` | starts the server |
| `app/routes/` | one file per part of the API |
| `app/models.py`, `app/database.py` | tables and database connection |
| `app/schemas.py` | what the server accepts and answers |
| `app/images.py` | Cloudinary |
| `app/mail.py` | the email about a new advertiser or donor |
| `app/security.py` | login check, message limit and security headers |
| `app/static/` | the admin page |

## Run it on your computer

1. `pip install -r requirements.txt`
2. Copy `.env.example` to `.env` and fill it in. For a quick try without Supabase, use `DATABASE_URL=sqlite:///local.db`.
3. `python main.py`, then open http://localhost:8000

Tests: `pip install pytest httpx`, then `python -m pytest -q`

## Email about new advertisers and donors

The server sends the email through a Gmail account:

1. Log in to the Google account that sends the emails and switch on **2-Step Verification**.
2. Open https://myaccount.google.com/apppasswords, create an app password and copy its 16 letters.
3. Fill in `MAIL_FROM` (that Gmail address), `MAIL_PASSWORD` (the 16 letters, not the normal password) and `MAIL_TO` (who receives the emails).

Without these three, or when Gmail refuses, messages still appear on the admin page. The reason is then in the log of the server.

## Put it online

Enter the names from `.env.example` as environment variables, with your values and without quotes. The server creates its tables itself.

**Render** (web service):

- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- `DATABASE_URL`: the Supabase **Session pooler** address, port 5432
- The free plan blocks email, so the `MAIL_` settings work only on a paid plan.

**Vercel:**

- Import the repository; `main.py` is found automatically.
- `DATABASE_URL`: the Supabase **Transaction pooler** address, port 6543
- `vercel.json` holds the region. Choose the one closest to your database.
- The free plan is for personal or non-commercial use only.

Never commit `.env`. It holds the passwords and keys.
