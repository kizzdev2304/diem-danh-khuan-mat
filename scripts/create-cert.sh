#!/bin/bash
# Script tạo self-signed certificate cho HTTPS proxy

CERT_DIR="./certs"
mkdir -p "$CERT_DIR"

echo "Đang tạo self-signed certificate..."

# Tạo private key
openssl genrsa -out "$CERT_DIR/key.pem" 2048

# Tạo certificate
openssl req -new -x509 -key "$CERT_DIR/key.pem" -out "$CERT_DIR/cert.pem" -days 365 \
  -subj "/C=VN/ST=HCM/L=HCM/O=Dev/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,DNS:*.localhost,IP:127.0.0.1,IP:::1"

echo "✅ Certificate đã được tạo tại: $CERT_DIR/"
echo "📝 cert.pem và key.pem đã sẵn sàng"

