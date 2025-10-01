# backend/controller/password_reset_controller.py
import os
import random
import string
from datetime import datetime, timedelta
import smtplib
from email.message import EmailMessage

from fastapi import HTTPException
from passlib.context import CryptContext

from DbConfig.db import (
    patient_collection,
    admin_collection,
    doctor_collection,
    password_reset_collection,
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

RESET_TTL_MINUTES = int(os.getenv("PASSWORD_RESET_TTL_MINUTES", "10"))

SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASS = os.getenv("SMTP_PASS")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USER or "")


def _send_email(to_email: str, subject: str, body: str) -> bool:
    """Send email via SMTP if configured. Returns True on success, False otherwise."""
    if not (SMTP_HOST and SMTP_USER and SMTP_PASS and SMTP_FROM):
        return False
    try:
        msg = EmailMessage()
        msg["From"] = SMTP_FROM
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.set_content(body)

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASS)
            server.send_message(msg)
        return True
    except Exception as e:
        print(f"[PasswordReset] Email send failed: {e}")
        return False


def _generate_code(length: int = 6) -> str:
    return "".join(random.choices(string.digits, k=length))


async def request_password_reset(email: str):
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")

    # Check user exists in any collection
    user = await patient_collection.find_one({"email": email})
    if not user:
        user = await admin_collection.find_one({"email": email})
    if not user:
        user = await doctor_collection.find_one({"email": email})
    if not user:
        # Do not reveal user existence for security
        return {"status": "ok", "message": "If the email exists, a code has been sent"}

    code = _generate_code()
    expires_at = datetime.utcnow() + timedelta(minutes=RESET_TTL_MINUTES)

    # Upsert a reset record
    await password_reset_collection.update_one(
        {"email": email},
        {"$set": {"email": email, "code": code, "expires_at": expires_at}},
        upsert=True,
    )

    # Try to send email; if not configured, print to console (dev fallback)
    sent = _send_email(
        email,
        "Your password reset code",
        f"Your password reset code is: {code}\nThis code expires in {RESET_TTL_MINUTES} minutes."
    )
    if not sent:
        print(f"[PasswordReset] Code for {email}: {code} (expires in {RESET_TTL_MINUTES} min)")

    return {"status": "ok", "message": "If the email exists, a code has been sent"}


async def confirm_password_reset(email: str, code: str, new_password: str):
    if not email or not code or not new_password:
        raise HTTPException(status_code=400, detail="Email, code and new_password are required")

    rec = await password_reset_collection.find_one({"email": email})
    if not rec or rec.get("code") != code:
        raise HTTPException(status_code=400, detail="Invalid code")

    if rec.get("expires_at") and datetime.utcnow() > rec["expires_at"]:
        raise HTTPException(status_code=400, detail="Code expired")

    hashed = pwd_context.hash(new_password)

    # Update password in all possible user collections
    updated_any = False
    for coll in (patient_collection, admin_collection, doctor_collection):
        res = await coll.update_one({"email": email}, {"$set": {"password": hashed}})
        if res.modified_count:
            updated_any = True

    # Cleanup reset record
    await password_reset_collection.delete_one({"email": email})

    if not updated_any:
        # User disappeared after request
        raise HTTPException(status_code=404, detail="User not found")

    return {"status": "ok", "message": "Password has been reset successfully"}


async def send_test_email(to_email: str):
    """Send a simple test email using configured SMTP settings."""
    if not to_email:
        raise HTTPException(status_code=400, detail="Email is required")
    body = (
        "SMTP test from MediPortal. If you received this, your SMTP configuration works.\n"
        f"Host: {SMTP_HOST}, User: {SMTP_USER}"
    )
    sent = _send_email(to_email, "MediPortal SMTP Test", body)
    if not sent:
        return {
            "status": "error",
            "message": "SMTP not configured or send failed. Check SMTP_* env vars.",
            "hints": [
                "Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM in .env",
                "For Gmail, use an App Password with 2-Step Verification",
                "Ensure outbound port 587 is allowed",
            ],
        }
    return {"status": "ok", "message": "Test email sent"}
