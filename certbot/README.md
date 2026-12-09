# Certbot and HAProxy SSL (production)

This directory is used for Let's Encrypt (certbot) and the combined PEM that HAProxy loads. It is **not** fully in git (`certbot/www/` and `certbot/haproxy-certs/*.pem` are ignored), so it **survives deploy** and is not overwritten by `git reset` or rebuilds.

## Layout

- **`certbot/www/`** - Webroot for `certbot certonly --webroot`. Your HTTP server must serve `/.well-known/acme-challenge/` from this path (HAProxy or front must route that path here).
- **`certbot/haproxy-certs/`** - Combined PEM file(s) for HAProxy. Mounted read-only into the container at `/etc/haproxy/certs`. HAProxy loads all `.pem` files from this directory for `bind *:443 ssl crt /etc/haproxy/certs`.

## Create/renew certificate (your domain)

Replace `app.your-domain.tld` with the origin you operate.

```bash
# 1. Obtain or renew certificate (webroot must be served at /.well-known/acme-challenge/)
certbot certonly --webroot -w /path/to/tera/certbot/www -d app.your-domain.tld

# 2. Combine fullchain + privkey for HAProxy
cat /etc/letsencrypt/live/app.your-domain.tld/fullchain.pem \
    /etc/letsencrypt/live/app.your-domain.tld/privkey.pem \
    > /path/to/tera/certbot/haproxy-certs/app.your-domain.tld.pem

# 3. Reload HAProxy so it picks up the new cert (no downtime)
docker exec pos-haproxy kill -HUP 1
```

## After deploy

The production compose overlay mounts `certbot/haproxy-certs` into HAProxy. If your combined PEM already exists on the host (e.g. from the steps above), HAProxy will use it. No need to copy certs elsewhere. **Without the prod override**, base compose uses the self-signed cert in `haproxy/certs/` so 443 still works (dev only).

For historical upstream context only, see **docs/0026-haproxy-ssl-amvara9.md**; substitute your own host and paths.
