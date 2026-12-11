"""Offline regression gate for deployable sources and assets. Run from repo root."""
import base64
import html
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote


def decoded(text):
    text = html.unescape(unquote(text)).replace(r'\/', '/')
    text = re.sub(r'\\(?:u00|x)([\da-f]{2})', lambda m: chr(int(m[1], 16)), text, flags=re.I)
    # Common constant expressions, plus embedded base64 data URIs and atob literals.
    text = re.sub(r'''['"]\s*\+\s*['"]''', '', text)
    for match in re.finditer(r'''(?:base64,|atob\(['"])([\w+/=]+)''', text):
        try:
            yield base64.b64decode(match[1], validate=True).decode('latin1')
        except ValueError:
            pass
    yield text


forbidden = re.compile(r'(?:satisfecho|satisfacto|satisfactho|amvara)\.de\b|(?:github\.com[/:]|githubusercontent\.com/)satisfecho/|\bsatisfecho/pos\b|(?:@|//)amvara9\b', re.I)
paths = subprocess.check_output(['git','ls-files','-co','--exclude-standard','-z']).decode().split('\0')
errors = []
count = 0
for name in paths:
    if not name or not Path(name).is_file():
        continue
    if not (name.startswith(('back/app/', 'front/src/', 'front/public/', 'front/scripts/',
                             'scripts/', 'ws-bridge/', 'haproxy/'))
            or name.startswith(('docker-compose', 'zerops', 'config.env', 'front/Dockerfile', 'front/docker-entrypoint'))):
        continue
    if name.endswith('.md') or name == 'scripts/check-legacy-destinations.py':
        continue
    raw = Path(name).read_bytes().decode('utf8', errors='replace')
    count += 1
    # Archived upstream tools are inert when guarded; the guard must be present.
    if name.startswith('scripts/') and 'ALLOW_ARCHIVED_UPSTREAM_TOOLS' in raw:
        continue
    for text in decoded(raw):
        for n, line in enumerate(text.splitlines(), 1):
            if not forbidden.search(line):
                continue
            # Exact denylist definitions; do not exempt these files as a whole.
            if name == 'back/app/deployment_destinations.py' and line.strip() == "for d in ('satisfecho.de', 'amvara.de'))":
                continue
            errors.append(f'{name}:{n}')
if errors:
    raise SystemExit('Retired destination(s):\n' + '\n'.join(errors))
print(f'Checked {count} runtime, deployment and smoke-test files')
