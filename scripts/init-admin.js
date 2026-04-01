const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://hanguyen01082008_db_user:8Gv16K1dLZT09JdG@cluster0.6eipr3u.mongodb.net/attendance-system?retryWrites=true&w=majority';

const AdminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['admin', 'instructor'],
    default: 'admin',
  },
}, {
  timestamps: true,
});

const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);

async function initAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: "admin" });
    if (existingAdmin) {
      console.log("⚠️  Admin user already exists!");
      console.log("Username: admin");
      console.log("Password: (already set)");
      await mongoose.connection.close();
      return;
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);

    const admin = new Admin({
      username: "admin",
      password: hashedPassword,
      role: "admin",
    });

    await admin.save();
    console.log("✅ Admin initialized successfully!");
    console.log("Username: admin");
    console.log("Password: admin123");
    
    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error initializing admin:", error);
    process.exit(1);
  }
}

initAdmin();
