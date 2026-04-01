/**
 * Script tạo self-signed certificate cho HTTPS proxy
 * Sử dụng openssl hoặc mkcert
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const certDir = path.join(__dirname, '../certs');
const keyFile = path.join(certDir, 'key.pem');
const certFile = path.join(certDir, 'cert.pem');

// Tạo thư mục certs nếu chưa có
if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir, { recursive: true });
}

console.log('🔐 Đang tạo self-signed certificate...\n');

try {
  // Kiểm tra xem có openssl không
  try {
    execSync('openssl version', { stdio: 'ignore' });
    
    console.log('📝 Sử dụng OpenSSL để tạo certificate...\n');
    
    // Tạo private key
    if (!fs.existsSync(keyFile)) {
      execSync(`openssl genrsa -out "${keyFile}" 2048`, { stdio: 'inherit' });
      console.log('✅ Private key đã được tạo\n');
    } else {
      console.log('ℹ️  Private key đã tồn tại, bỏ qua...\n');
    }
    
    // Tạo certificate
    if (!fs.existsSync(certFile)) {
      const subject = '/C=VN/ST=HCM/L=HCM/O=Dev/CN=localhost';
      execSync(
        `openssl req -new -x509 -key "${keyFile}" -out "${certFile}" -days 365 -subj "${subject}"`,
        { stdio: 'inherit' }
      );
      console.log('\n✅ Certificate đã được tạo\n');
    } else {
      console.log('ℹ️  Certificate đã tồn tại, bỏ qua...\n');
    }
    
    console.log('📁 Certificate location:');
    console.log(`   Key: ${keyFile}`);
    console.log(`   Cert: ${certFile}\n`);
    console.log('✅ Hoàn tất! Bây giờ bạn có thể chạy: npm run dev:https\n');
    
  } catch (error) {
    console.error('❌ OpenSSL không được tìm thấy!\n');
    console.log('📝 Hướng dẫn cài đặt OpenSSL:\n');
    console.log('Windows:');
    console.log('  1. Tải từ: https://slproweb.com/products/Win32OpenSSL.html');
    console.log('  2. Hoặc cài đặt Git for Windows (đã bao gồm OpenSSL)\n');
    console.log('Mac:');
    console.log('  brew install openssl\n');
    console.log('Linux:');
    console.log('  sudo apt-get install openssl\n');
    console.log('Hoặc sử dụng mkcert (khuyến nghị):');
    console.log('  1. npm install -g mkcert');
    console.log('  2. mkcert -install');
    console.log('  3. mkcert localhost 127.0.0.1 ::1');
    console.log('  4. Di chuyển cert.pem và key.pem vào thư mục certs/\n');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Lỗi khi tạo certificate:', error.message);
  process.exit(1);
}

