"""Capture outbound SMTP in pytest, even if the host supplies real credentials."""
import pytest


@pytest.fixture(autouse=True)
def captured_smtp(monkeypatch):
    messages = []

    async def capture(message, **kwargs):
        messages.append(message)
        return {}, 'captured locally'

    monkeypatch.setattr('aiosmtplib.send', capture)
    return messages
