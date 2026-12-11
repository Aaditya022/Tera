set -eu
src=$PWD/scripts/init-zerops-web.sh
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
mkdir web-dist
sed 's@/etc/resolv.conf@./fixture@g' "$src" > init.sh
printf 'nameserver 127.0.0.1\nnameserver ::1\n' > fixture
GOOGLE_ANALYTICS_MEASUREMENT_ID=G-REVIEW sh init.sh
grep -Fx 'resolver 127.0.0.1 [::1] valid=5s ipv6=off;' nginx-resolvers.conf
grep -Fx "window.__GA_MEASUREMENT_ID__ = 'G-REVIEW';" web-dist/runtime-config.js
for id in '' "G-bad'value"; do
    GOOGLE_ANALYTICS_MEASUREMENT_ID="$id" sh init.sh
    grep -Fx "window.__GA_MEASUREMENT_ID__ = '';" web-dist/runtime-config.js
done
: > fixture
if sh init.sh; then exit 1; fi
echo 'Init fixture checks passed'
