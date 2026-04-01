import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const usersFile = path.join(dataDir, 'users.json');
const attendanceFile = path.join(dataDir, 'attendance.json');
const adminFile = path.join(dataDir, 'admin.json');

export interface User {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  faceDescriptor?: number[];
  qrCode?: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  userId: string;
  userName: string;
  method: 'face' | 'qr';
  timestamp: string;
  date: string;
}

export interface Admin {
  id: string;
  username: string;
  password: string; // hashed
  createdAt: string;
}

// Initialize files if they don't exist
function initFile(filePath: string, defaultValue: any[]) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
  }
}

initFile(usersFile, []);
initFile(attendanceFile, []);
// Admin file will be initialized by scripts/init-admin.js
initFile(adminFile, []);

export function getUsers(): User[] {
  try {
    const data = fs.readFileSync(usersFile, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveUsers(users: User[]) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

export function getAttendance(): Attendance[] {
  try {
    const data = fs.readFileSync(attendanceFile, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveAttendance(attendance: Attendance[]) {
  fs.writeFileSync(attendanceFile, JSON.stringify(attendance, null, 2));
}

export function getAdmins(): Admin[] {
  try {
    const data = fs.readFileSync(adminFile, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveAdmins(admins: Admin[]) {
  fs.writeFileSync(adminFile, JSON.stringify(admins, null, 2));
}

