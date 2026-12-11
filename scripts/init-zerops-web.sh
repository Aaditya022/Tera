#!/bin/sh
# Run in the deployed artifact directory, before nginx starts.
set -eu

awk '$1 == "nameserver" && $2 ~ /^[0-9a-fA-F.:]+$/ {
    addr = index($2, ":") ? "[" $2 "]" : $2
    servers = servers " " addr
}
END {
    if (!length(servers)) exit 1
    print "resolver" servers " valid=5s ipv6=off;"
    print "resolver_timeout 5s;"
}' /etc/resolv.conf > nginx-resolvers.conf || {
    echo 'Cannot configure nginx: no usable container DNS resolver' >&2
    exit 1
}

# The measurement ID is public. Never serialize the rest of the environment.
id=${GOOGLE_ANALYTICS_MEASUREMENT_ID:-}
case "$id" in
    *[!A-Za-z0-9-]*|G-) id='' ;;
    G-*) ;;
    *) id='' ;;
esac
printf "window.__GA_MEASUREMENT_ID__ = '%s';\n" "$id" > web-dist/runtime-config.js
