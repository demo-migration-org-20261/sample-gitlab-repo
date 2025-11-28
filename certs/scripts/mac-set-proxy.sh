#!/usr/bin/env bash
# scripts/mac-set-proxy.sh
# Set system HTTP/HTTPS proxy to local DLP Agent (127.0.0.1:8888)

PROXY_HOST="127.0.0.1"
PROXY_PORT="8888"
SERVICE="Wi-Fi"

echo "Setting HTTP/HTTPS proxy on ${SERVICE} → ${PROXY_HOST}:${PROXY_PORT}"

networksetup -setwebproxy "${SERVICE}" "${PROXY_HOST}" "${PROXY_PORT}"
networksetup -setsecurewebproxy "${SERVICE}" "${PROXY_HOST}" "${PROXY_PORT}"

# Optional: don't proxy local addresses
networksetup -setproxybypassdomains "${SERVICE}" "localhost" "127.0.0.1"

echo "Proxy set. You may need to trust the Root CA certificate (certs/ca-cert.pem)."
