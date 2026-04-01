const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const dataDir = path.join(process.cwd(), 'data');
const adminFile = path.join(dataDir, 'admin.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

async function initAdmin() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = [
    {
      id: '1',
      username: 'admin',
      password: hashedPassword,
      createdAt: new Date().toISOString()
    }
  ];

  fs.writeFileSync(adminFile, JSON.stringify(admin, null, 2));
  console.log('Admin initialized successfully!');
  console.log('Username: admin');
  console.log('Password: admin123');
}

initAdmin().catch(console.error);

