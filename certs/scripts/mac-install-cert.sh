#!/bin/bash
CERT_PATH="$(dirname "$0")/../agent/certs/rootCA.pem"

if [ ! -f "$CERT_PATH" ]; then
  echo "[CERT] rootCA.pem not found"
  exit 1
fi

sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain "$CERT_PATH"

echo "[CERT] Root CA installed successfully"
