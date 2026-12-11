"""Retired infrastructure: rejection rules only, never runtime destinations."""

from urllib.parse import unquote, urlsplit


def retired_host(host: str) -> bool:
    try:
        name = unquote(host.strip()).encode('idna').decode('ascii').lower().rstrip('.')
    except UnicodeError:
        return True
    return name == 'amvara9' or any(name == d or name.endswith('.' + d)
                                    for d in ('satisfecho.de', 'amvara.de'))


def allowed_http_destination(value: str) -> bool:
    try:
        url = urlsplit(value)
        host = url.hostname or ''
        path = unquote(url.path).lower().strip('/').split('/')
        return bool(url.scheme in ('http', 'https') and host and not url.username
                    and not url.password and '\\' not in value and not retired_host(host)
                    and not (host.lower().rstrip('.') == 'github.com' and path[:1] == ['satisfecho']))
    except (UnicodeError, ValueError):
        return False
