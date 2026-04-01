@echo off
REM Script tạo self-signed certificate cho HTTPS proxy (Windows)

if not exist "certs" mkdir certs

echo Đang tạo self-signed certificate...

REM Tạo private key
openssl genrsa -out certs\key.pem 2048

REM Tạo certificate
openssl req -new -x509 -key certs\key.pem -out certs\cert.pem -days 365 -subj "/C=VN/ST=HCM/L=HCM/O=Dev/CN=localhost"

echo ✅ Certificate đã được tạo tại: certs\
echo 📝 cert.pem và key.pem đã sẵn sàng

