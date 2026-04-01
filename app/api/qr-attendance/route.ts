import { NextRequest, NextResponse } from 'next/server';
import { getUsers, createAttendance } from '@/lib/db-mongodb';
import { authenticateUser } from '@/lib/api-utils';
import connectDB from '@/lib/mongodb';
import Attendance from '@/models/Attendance';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const auth = authenticateUser(request);
    if (!auth.success) return auth.response;

    const { qrCode } = await request.json();

    if (!qrCode) {
      return NextResponse.json(
        { success: false, message: 'QR code không hợp lệ' },
        { status: 400 }
      );
    }

    await connectDB();
    const users = await getUsers();
    const user = users.find((u: any) => u.qrCode === qrCode);

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'QR code không hợp lệ hoặc không tồn tại' },
        { status: 404 }
      );
    }

    // Kiểm tra đã điểm danh hôm nay chưa
    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = await Attendance.findOne({
      userId: user.id,
      date: today,
      method: 'qr',
    });

    if (existingAttendance) {
      return NextResponse.json(
        { success: false, message: 'Bạn đã điểm danh hôm nay rồi' },
        { status: 400 }
      );
    }

    // Record attendance
    await createAttendance({
      userId: user.id,
      userName: user.name,
      method: 'qr' as const,
      timestamp: new Date(),
      date: today,
    });

    return NextResponse.json({
      success: true,
      userName: user.name,
      message: 'Điểm danh thành công',
    });
  } catch (error) {
    console.error('Error in QR attendance:', error);
    return NextResponse.json(
      { success: false, message: 'Lỗi server' },
      { status: 500 }
    );
  }
}
