# HAProxy SSL certificates (legacy / alternative path)

**Production uses `certbot/haproxy-certs/`, not `certs/`.** The production compose overlay mounts `./certbot/haproxy-certs` into HAProxy. Use **certbot/README.md** for the actual workflow (certbot webroot, combined PEM, `kill -HUP 1` reload).

If you prefer to use this `certs/` directory instead, change `docker-compose.prod.yml` to mount `./certs` and put your combined PEM here. For the documented certbot flow, use **certbot/haproxy-certs**.
