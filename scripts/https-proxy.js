/**
 * HTTPS Proxy Server cho Next.js
 * Tạo HTTPS tunnel để camera hoạt động trên mobile
 */

const https = require('https');
const http = require('http');
const { createServer } = require('http');
const { parse } = require('url');
const fs = require('fs');
const path = require('path');

const PORT = 3001; // Port cho HTTPS proxy
const NEXT_PORT = 3000; // Port của Next.js server

// Tạo self-signed certificate (chỉ cho development)
function createSelfSignedCert() {
  const certPath = path.join(__dirname, '../certs');
  if (!fs.existsSync(certPath)) {
    fs.mkdirSync(certPath, { recursive: true });
  }

  const certFile = path.join(certPath, 'cert.pem');
  const keyFile = path.join(certPath, 'key.pem');

  // Nếu chưa có certificate, hướng dẫn tạo
  if (!fs.existsSync(certFile) || !fs.existsSync(keyFile)) {
    console.log('\n⚠️  Chưa có SSL certificate!');
    console.log('📝 Tạo certificate bằng một trong các cách sau:\n');
    console.log('Cách 1: Sử dụng mkcert (khuyến nghị):');
    console.log('  1. Cài đặt: npm install -g mkcert');
    console.log('  2. Chạy: mkcert -install');
    console.log('  3. Chạy: mkcert localhost 127.0.0.1 ::1');
    console.log('  4. Di chuyển cert.pem và key.pem vào thư mục certs/\n');
    console.log('Cách 2: Sử dụng openssl:');
    console.log('  openssl req -x509 -newkey rsa:4096 -nodes -keyout certs/key.pem -out certs/cert.pem -days 365 -subj "/CN=localhost"\n');
    console.log('Cách 3: Sử dụng localtunnel (đơn giản nhất):');
    console.log('  npx localtunnel --port 3000\n');
    return null;
  }

  return {
    cert: fs.readFileSync(certFile),
    key: fs.readFileSync(keyFile),
  };
}

// Proxy request đến Next.js server
function proxyRequest(req, res, targetPort) {
  const options = {
    hostname: 'localhost',
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: `localhost:${targetPort}`,
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    console.error('Proxy error:', err);
    res.writeHead(500);
    res.end('Proxy Error');
  });

  req.pipe(proxyReq);
}

// Start HTTPS server
function startHttpsServer() {
  const ssl = createSelfSignedCert();
  if (!ssl) {
    console.log('❌ Không thể khởi động HTTPS server. Vui lòng tạo certificate trước.');
    return;
  }

  const server = https.createServer(ssl, (req, res) => {
    proxyRequest(req, res, NEXT_PORT);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log('\n✅ HTTPS Proxy Server đã khởi động!');
    console.log(`📱 Truy cập từ mobile: https://[IP-của-máy]:${PORT}`);
    console.log(`💻 Truy cập từ máy tính: https://localhost:${PORT}`);
    console.log('\n⚠️  Lưu ý:');
    console.log('   - Trình duyệt sẽ cảnh báo về self-signed certificate');
    console.log('   - Click "Advanced" và "Proceed" để tiếp tục');
    console.log('   - Camera sẽ hoạt động vì đây là HTTPS\n');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} đã được sử dụng. Vui lòng đổi port khác.`);
    } else {
      console.error('Server error:', err);
    }
  });
}

// Start HTTP server để redirect sang HTTPS
const httpServer = createServer((req, res) => {
  const host = req.headers.host || `localhost:${PORT}`;
  res.writeHead(301, {
    Location: `https://${host}${req.url}`,
  });
  res.end();
});

httpServer.listen(3002, () => {
  console.log('HTTP redirect server đang chạy trên port 3002');
});

startHttpsServer();

