"""Production must not send or advertise mail as the upstream project identity.

Sender configuration is explicit in every environment. SMTP is mocked.
"""

from __future__ import annotations

import asyncio
import os
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.email_service import send_email
from app.settings import _is_legacy_upstream_email, settings
from app.settings import Settings


@pytest.mark.parametrize('key,bad', [('SUPPORT_EMAIL','support@satisfecho.de'),
                                     ('PUBLIC_APP_BASE_URL','https://www.satisfecho.de/reset'),
                                     ('EMAIL_FROM','admin@satisfecho.de')])
def test_development_rejects_retired_configuration(key, bad):
    with pytest.raises(ValueError, match=key):
        Settings(_env_file=None, PRODUCTION=False, SMTP_USER='', SMTP_PASSWORD='', **{key: bad})


def test_support_contact_and_public_url_are_optional():
    for mailbox, url in [('', ''), ('support@example.org','https://restaurant.example.org')]:
        config = Settings(_env_file=None, PRODUCTION=False, SMTP_USER='', SMTP_PASSWORD='',
                          SUPPORT_EMAIL=mailbox, EMAIL_FROM='', PUBLIC_APP_BASE_URL=url)
        assert (config.support_email, config.public_app_base_url) == (mailbox, url)

_BACK_ROOT = Path(__file__).resolve().parent.parent

_OK_SECRET = "unit-test-secret-key-not-a-placeholder-email"
_OK_REFRESH = "unit-test-refresh-secret-not-a-placeholder-email"


def _run_snippet(snippet: str, extra_env: dict[str, str] | None = None) -> subprocess.CompletedProcess[str]:
    code = f"""
import sys
sys.path.insert(0, {_BACK_ROOT.as_posix()!r})
{snippet}
"""
    env = os.environ.copy()
    env.update(extra_env or {})
    return subprocess.run(
        [sys.executable, "-c", code],
        cwd=str(_BACK_ROOT),
        capture_output=True,
        text=True,
        timeout=60,
        env=env,
    )


def _production_env(**overrides: str) -> dict[str, str]:
    env = {
        "PRODUCTION": "true",
        "SECRET_KEY": _OK_SECRET,
        "REFRESH_SECRET_KEY": _OK_REFRESH,
        "CORS_ORIGINS": "https://tera.test",
        "SMTP_USER": "mailer@tera.test",
        "SMTP_PASSWORD": "not-a-real-password",
        "SUPPORT_EMAIL": "",
    }
    env.update(overrides)
    return env


def test_legacy_upstream_email_detection() -> None:
    assert _is_legacy_upstream_email("noreply@satisfecho.de")
    assert _is_legacy_upstream_email(" Support@Satisfecho.DE ")
    assert _is_legacy_upstream_email("x@mail.satisfecho.de")
    assert not _is_legacy_upstream_email("x@satisfecho.de.evil.test")
    assert not _is_legacy_upstream_email("x@notsatisfecho.de")
    assert not _is_legacy_upstream_email("")
    assert not _is_legacy_upstream_email("not-an-email")


@pytest.mark.parametrize("sender", ["noreply@satisfecho.de", "", "not-an-address", "Ops <admin@satisfecho.de>"])
def test_production_rejects_invalid_email_from_with_smtp(sender: str) -> None:
    proc = _run_snippet(
        "from app.settings import settings\nprint(settings.email_from)\n",
        _production_env(EMAIL_FROM=sender),
    )
    assert proc.returncode != 0
    assert "EMAIL_FROM" in proc.stderr


def test_production_rejects_legacy_support_email() -> None:
    proc = _run_snippet(
        "from app.settings import settings\nprint(settings.support_email)\n",
        _production_env(
            EMAIL_FROM="mailer@example.org",
            SUPPORT_EMAIL="support@satisfecho.de",
        ),
    )
    assert proc.returncode != 0
    assert "SUPPORT_EMAIL" in proc.stderr


def test_production_accepts_operator_owned_addresses() -> None:
    proc = _run_snippet(
        "from app.settings import settings\n"
        "assert settings.email_from == 'mailer@example.org'\n"
        "assert settings.support_email == 'support@example.org'\n"
        "print('ok')\n",
        _production_env(
            EMAIL_FROM="mailer@example.org",
            SUPPORT_EMAIL="support@example.org",
        ),
    )
    assert proc.returncode == 0
    assert "ok" in proc.stdout


def test_production_without_smtp_keeps_dev_default_importable() -> None:
    """No SMTP yet: startup is allowed, while the send guard blocks later misuse."""
    env = _production_env(SMTP_USER="", SMTP_PASSWORD="", EMAIL_FROM="noreply@satisfecho.de")
    proc = _run_snippet(
        "from app.settings import settings\nassert settings.email_from == 'noreply@satisfecho.de'\nprint('ok')\n",
        env,
    )
    assert proc.returncode == 0
    assert "ok" in proc.stdout


@pytest.mark.parametrize("tenant_override", [False, True])
def test_send_guard_blocks_legacy_sender_without_network(monkeypatch: pytest.MonkeyPatch, tenant_override: bool) -> None:
    async def unexpected_send(*args, **kwargs):
        pytest.fail("blocked sender reached SMTP")

    monkeypatch.setattr("app.email_service.aiosmtplib.send", unexpected_send)
    monkeypatch.setattr(settings, "is_production", True)
    monkeypatch.setattr(settings, "smtp_user", "mailer@tera.test")
    monkeypatch.setattr(settings, "smtp_password", "not-a-real-password")
    monkeypatch.setattr(settings, "email_from", "mailer@example.org" if tenant_override else "noreply@satisfecho.de")
    tenant = SimpleNamespace(
        smtp_user="test", smtp_password="test", smtp_host="localhost", smtp_port=587,
        smtp_use_tls=True, email_from="support@mail.satisfecho.de", email_from_name="Test",
    ) if tenant_override else None

    sent = asyncio.run(
        send_email("guest@tera.test", "Subject", "<p>Body</p>", "Body", tenant=tenant)
    )
    assert sent is False


def test_send_guard_allows_operator_owned_sender(monkeypatch: pytest.MonkeyPatch) -> None:
    """The guard passes operator-owned senders to the SMTP layer (mocked here)."""
    calls: list[object] = []

    async def fake_send(message, **kwargs):
        calls.append(message)

    monkeypatch.setattr(settings, "is_production", True)
    monkeypatch.setattr(settings, "smtp_user", "mailer@tera.test")
    monkeypatch.setattr(settings, "smtp_password", "not-a-real-password")
    monkeypatch.setattr(settings, "email_from", "mailer@example.org")
    monkeypatch.setattr(settings, "smtp_host", "smtp.tera.test")

    import app.email_service as email_service

    monkeypatch.setattr(email_service.aiosmtplib, "send", fake_send)

    sent = asyncio.run(
        send_email("guest@tera.test", "Subject", "<p>Body</p>", "Body")
    )
    assert sent is True
    assert len(calls) == 1
