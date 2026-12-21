#!/usr/bin/env bash
set -euo pipefail

image=hacienda-303:smoke
docker build -t "$image" .
container=$(docker run --rm -d -p 127.0.0.1::8080 "$image")
trap 'docker rm -f "$container" >/dev/null 2>&1 || true' EXIT
base="http://$(docker port "$container" 8080/tcp)"
# El socket publicado puede aceptar y resetear conexiones antes de arrancar Nginx.
ready=0
for attempt in {1..15}; do
  if body=$(curl -fs --max-time 2 "$base/healthz") && [ "$body" = ok ]; then
    ready=1
    break
  fi
  sleep 1
done
if [ "$ready" != 1 ]; then
  docker logs "$container" >&2
  exit 1
fi
printf 'healthz: %s\n' "$body"
test "$(docker exec "$container" id -u)" -ne 0
for path in / /tecnica /tecnica/ /empezar /empezar/; do
  curl -fsS "$base$path" | grep -F '<div id="root"></div>' >/dev/null
done
curl -fsSI "$base/" | grep -iq '^content-security-policy:'
test "$(curl -sS -o /dev/null -w '%{http_code}' "$base/404-smoke")" = 404
test "$(curl -sS -o /dev/null -w '%{http_code}' "$base/assets/missing.js")" = 404
test "$(curl -sS -o /dev/null -w '%{http_code}' -H 'Host: www.hacienda-303.686f6c61.dev' "$base/empezar")" = 308
