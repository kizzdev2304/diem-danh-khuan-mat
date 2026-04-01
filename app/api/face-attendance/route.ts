import { NextRequest, NextResponse } from 'next/server';
import { createAttendance } from '@/lib/db-mongodb';
import { authenticateUser } from '@/lib/api-utils';
import connectDB from '@/lib/mongodb';
import Attendance from '@/models/Attendance';

function euclideanDistance(descriptor1: number[], descriptor2: number[]): number {
  let sum = 0;
  for (let i = 0; i < descriptor1.length; i++) {
    sum += Math.pow(descriptor1[i] - descriptor2[i], 2);
  }
  return Math.sqrt(sum);
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication using shared utility
    const auth = authenticateUser(request);
    if (!auth.success) return auth.response;

    const { descriptor, classId, faceImage } = await request.json();

    if (!descriptor || !Array.isArray(descriptor)) {
      return NextResponse.json(
        { success: false, message: 'Descriptor không hợp lệ' },
        { status: 400 }
      );
    }

    if (!classId) {
      return NextResponse.json(
        { success: false, message: 'Vui lòng chọn lớp học' },
        { status: 400 }
      );
    }

    await connectDB();
    
    // Lấy user từ email để có MongoDB ObjectId
    const { getUserByEmail, getClassById } = await import('@/lib/db-mongodb');
    const user = await getUserByEmail(auth.decoded.email);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Người dùng không tồn tại' },
        { status: 404 }
      );
    }

    // Lấy thông tin lớp học
    const classInfo = await getClassById(classId);
    if (!classInfo) {
      return NextResponse.json(
        { success: false, message: 'Lớp học không tồn tại' },
        { status: 404 }
      );
    }

    // Kiểm tra sinh viên có trong lớp không
    if (!classInfo.studentIds?.includes(user.id)) {
      return NextResponse.json(
        { success: false, message: 'Bạn không thuộc lớp học này' },
        { status: 403 }
      );
    }

    // So sánh với khuôn mặt của chính user đang đăng nhập
    if (!user.faceDescriptor || user.faceDescriptor.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Bạn chưa đăng ký khuôn mặt. Vui lòng đăng ký khuôn mặt trước.' },
        { status: 400 }
      );
    }

    const distance = euclideanDistance(descriptor, user.faceDescriptor);
    const threshold = 0.6; // Ngưỡng nhận diện

    if (distance < threshold) {
      // Kiểm tra xem đã điểm danh hôm nay chưa - dùng MongoDB query trực tiếp thay vì load toàn bộ
      const today = new Date().toISOString().split('T')[0];
      const existingAttendance = await Attendance.findOne({
        userId: user.id,
        classId: classId,
        date: today,
      });

      if (existingAttendance) {
        return NextResponse.json(
          {
            success: false,
            message: 'Bạn đã điểm danh lớp này hôm nay rồi',
          },
          { status: 400 }
        );
      }

      // Record attendance với ảnh khuôn mặt tại thời điểm điểm danh
      await createAttendance({
        userId: user.id,
        userName: user.name,
        classId: classInfo.id,
        className: classInfo.name,
        method: 'face' as const,
        timestamp: new Date(),
        date: today,
        faceImage: faceImage || null, // Lưu ảnh tại thời điểm điểm danh
      });

      return NextResponse.json({
        success: true,
        userName: user.name,
        message: 'Điểm danh thành công',
      });
    } else {
      return NextResponse.json(
        { success: false, message: 'Không nhận diện được khuôn mặt. Vui lòng đảm bảo đây là khuôn mặt của bạn và đã đăng ký khuôn mặt trước.' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error in face attendance:', error);
    return NextResponse.json(
      { success: false, message: 'Lỗi server' },
      { status: 500 }
    );
  }
}
