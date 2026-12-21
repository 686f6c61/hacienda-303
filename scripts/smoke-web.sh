#!/usr/bin/env bash
set -euo pipefail

image=hacienda-303:smoke
docker build -t "$image" .
container=$(docker run --rm -d -p 127.0.0.1::8080 "$image")
trap 'docker rm -f "$container" >/dev/null 2>&1 || true' EXIT
base="http://$(docker port "$container" 8080/tcp)"
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS "$base/healthz" | grep -Fx ok
test "$(docker exec "$container" id -u)" -ne 0
for path in / /tecnica /tecnica/ /empezar /empezar/; do
  curl -fsS "$base$path" | grep -F '<div id="root"></div>' >/dev/null
done
curl -fsSI "$base/" | grep -iq '^content-security-policy:'
test "$(curl -sS -o /dev/null -w '%{http_code}' "$base/404-smoke")" = 404
test "$(curl -sS -o /dev/null -w '%{http_code}' "$base/assets/missing.js")" = 404
test "$(curl -sS -o /dev/null -w '%{http_code}' -H 'Host: www.hacienda-303.686f6c61.dev' "$base/empezar")" = 308
