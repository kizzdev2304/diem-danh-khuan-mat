import connectDB from './mongodb';
import User, { IUser } from '@/models/User';
import Admin, { IAdmin } from '@/models/Admin';
import Attendance, { IAttendance } from '@/models/Attendance';
import Class, { IClass } from '@/models/Class';
import AttendanceSession, { IAttendanceSession } from '@/models/AttendanceSession';

// Export interfaces for compatibility
export type { IUser as User, IAdmin as Admin, IAttendance as Attendance, IClass as Class, IAttendanceSession as AttendanceSession };

// User functions
export async function getUsers(): Promise<IUser[]> {
  await connectDB();
  const users = await User.find({}).lean();
  return users.map((user: any) => ({
    ...user,
    id: user._id.toString(),
    createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
  })) as IUser[];
}

export async function saveUsers(users: IUser[]): Promise<void> {
  await connectDB();
  for (const user of users) {
    if (user.id) {
      await User.findByIdAndUpdate(user.id, user, { upsert: true });
    } else {
      await User.create(user);
    }
  }
}

export async function getUserById(id: string): Promise<IUser | null> {
  await connectDB();
  const user = await User.findById(id).lean();
  if (!user) return null;
  return {
    ...user,
    id: user._id.toString(),
    createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
  } as IUser;
}

export async function getUserByEmail(email: string): Promise<IUser | null> {
  await connectDB();
  const user = await User.findOne({ email }).lean();
  if (!user) return null;
  return {
    ...user,
    id: user._id.toString(),
    createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
  } as IUser;
}

// Admin functions
export async function getAdmins(): Promise<IAdmin[]> {
  await connectDB();
  const admins = await Admin.find({}).lean();
  return admins.map((admin: any) => ({
    ...admin,
    id: admin._id.toString(),
    createdAt: admin.createdAt?.toISOString() || new Date().toISOString(),
  })) as IAdmin[];
}

export async function saveAdmins(admins: IAdmin[]): Promise<void> {
  await connectDB();
  for (const admin of admins) {
    if (admin.id) {
      await Admin.findByIdAndUpdate(admin.id, admin, { upsert: true });
    } else {
      await Admin.create(admin);
    }
  }
}

export async function getAdminByUsername(username: string): Promise<IAdmin | null> {
  await connectDB();
  const admin = await Admin.findOne({ username }).lean();
  if (!admin) return null;
  return {
    ...admin,
    id: admin._id.toString(),
    createdAt: admin.createdAt?.toISOString() || new Date().toISOString(),
  } as IAdmin;
}

// Attendance functions
export async function getAttendance(): Promise<IAttendance[]> {
  await connectDB();
  const attendance = await Attendance.find({}).sort({ timestamp: -1 }).lean();
  return attendance.map((record: any) => ({
    ...record,
    id: record._id.toString(),
    timestamp: record.timestamp?.toISOString() || new Date().toISOString(),
    createdAt: record.createdAt?.toISOString() || new Date().toISOString(),
  })) as IAttendance[];
}

export async function saveAttendance(attendance: IAttendance[]): Promise<void> {
  await connectDB();
  for (const record of attendance) {
    if (record.id) {
      await Attendance.findByIdAndUpdate(record.id, record, { upsert: true });
    } else {
      await Attendance.create(record);
    }
  }
}

export async function createAttendance(attendance: {
  userId: string;
  userName: string;
  classId?: string;
  className?: string;
  method: "face" | "qr" | "code";
  timestamp?: Date;
  date: string;
  faceImage?: string;
}): Promise<IAttendance> {
  await connectDB();
  const newAttendance = await Attendance.create(attendance);
  return {
    ...newAttendance.toObject(),
    id: newAttendance._id.toString(),
    timestamp: newAttendance.timestamp?.toISOString() || new Date().toISOString(),
    createdAt: newAttendance.createdAt?.toISOString() || new Date().toISOString(),
  } as IAttendance;
}

// Class functions
export async function getClasses(): Promise<IClass[]> {
  await connectDB();
  const classes = await Class.find({}).lean();
  return classes.map((cls: any) => ({
    ...cls,
    id: cls._id.toString(),
    createdAt: cls.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: cls.updatedAt?.toISOString() || new Date().toISOString(),
  })) as IClass[];
}

export async function saveClasses(classes: IClass[]): Promise<void> {
  await connectDB();
  for (const cls of classes) {
    if (cls.id) {
      await Class.findByIdAndUpdate(cls.id, cls, { upsert: true });
    } else {
      await Class.create(cls);
    }
  }
}

export async function getClassById(id: string): Promise<IClass | null> {
  await connectDB();
  const cls = await Class.findById(id).lean();
  if (!cls) return null;
  return {
    ...cls,
    id: cls._id.toString(),
    createdAt: cls.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: cls.updatedAt?.toISOString() || new Date().toISOString(),
  } as IClass;
}

export async function createClass(cls: {
  name: string;
  code: string;
  description?: string;
  instructorId: string;
  instructorName: string;
  studentIds?: string[];
  schedule?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room?: string;
  };
}): Promise<IClass> {
  await connectDB();
  const newClass = await Class.create(cls);
  return {
    ...newClass.toObject(),
    id: newClass._id.toString(),
    createdAt: newClass.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: newClass.updatedAt?.toISOString() || new Date().toISOString(),
  } as IClass;
}

export async function updateClass(id: string, updates: Partial<IClass>): Promise<IClass | null> {
  await connectDB();
  const updated = await Class.findByIdAndUpdate(id, updates, { new: true }).lean();
  if (!updated) return null;
  return {
    ...updated,
    id: updated._id.toString(),
    createdAt: updated.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: updated.updatedAt?.toISOString() || new Date().toISOString(),
  } as IClass;
}

export async function deleteClass(id: string): Promise<boolean> {
  await connectDB();
  const result = await Class.findByIdAndDelete(id);
  return !!result;
}

// AttendanceSession functions
export async function getAttendanceSessions(): Promise<IAttendanceSession[]> {
  await connectDB();
  const sessions = await AttendanceSession.find({}).sort({ createdAt: -1 }).lean();
  return sessions.map((session: any) => ({
    ...session,
    id: session._id.toString(),
    createdAt: session.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: session.updatedAt?.toISOString() || new Date().toISOString(),
    expiresAt: session.expiresAt?.toISOString() || new Date().toISOString(),
  })) as IAttendanceSession[];
}

export async function getAttendanceSessionByCode(code: string): Promise<IAttendanceSession | null> {
  await connectDB();
  const session = await AttendanceSession.findOne({ code, status: 'active' }).lean();
  if (!session) return null;
  return {
    ...session,
    id: session._id.toString(),
    createdAt: session.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: session.updatedAt?.toISOString() || new Date().toISOString(),
    expiresAt: session.expiresAt?.toISOString() || new Date().toISOString(),
  } as IAttendanceSession;
}

export async function getAttendanceSessionByQrCode(qrCode: string): Promise<IAttendanceSession | null> {
  await connectDB();
  const session = await AttendanceSession.findOne({ qrCode, status: 'active' }).lean();
  if (!session) return null;
  return {
    ...session,
    id: session._id.toString(),
    createdAt: session.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: session.updatedAt?.toISOString() || new Date().toISOString(),
    expiresAt: session.expiresAt?.toISOString() || new Date().toISOString(),
  } as IAttendanceSession;
}

export async function createAttendanceSession(session: {
  classId: string;
  className: string;
  instructorId: string;
  instructorName: string;
  qrCode: string;
  code: string;
  status: "active" | "expired" | "closed";
  expiresAt: Date;
}): Promise<IAttendanceSession> {
  await connectDB();
  const newSession = await AttendanceSession.create(session);
  return {
    ...newSession.toObject(),
    id: newSession._id.toString(),
    createdAt: newSession.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: newSession.updatedAt?.toISOString() || new Date().toISOString(),
    expiresAt: newSession.expiresAt?.toISOString() || new Date().toISOString(),
  } as IAttendanceSession;
}

export async function updateAttendanceSession(id: string, updates: Partial<IAttendanceSession>): Promise<IAttendanceSession | null> {
  await connectDB();
  const updated = await AttendanceSession.findByIdAndUpdate(id, updates, { new: true }).lean();
  if (!updated) return null;
  return {
    ...updated,
    id: updated._id.toString(),
    createdAt: updated.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: updated.updatedAt?.toISOString() || new Date().toISOString(),
    expiresAt: updated.expiresAt?.toISOString() || new Date().toISOString(),
  } as IAttendanceSession;
}

export async function deleteAttendanceSession(id: string): Promise<boolean> {
  await connectDB();
  const result = await AttendanceSession.findByIdAndDelete(id);
  return !!result;
}

// Helper function to generate 5-digit code
export function generateAttendanceCode(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

