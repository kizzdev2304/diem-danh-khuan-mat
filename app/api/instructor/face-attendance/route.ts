import { NextRequest, NextResponse } from "next/server";
import { verifyToken, verifyUserToken } from "@/lib/auth";
import { getClassById, getUsers, getUserByEmail, createAttendance } from "@/lib/db-mongodb";
import connectDB from "@/lib/mongodb";

function getTokenFromRequest(request: NextRequest): { token: string | null; type: "admin" | "instructor" | null } {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return { token: null, type: null };

  const cookies = cookieHeader.split(";").reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split("=");
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);

  if (cookies.instructorToken) {
    return { token: cookies.instructorToken, type: "instructor" };
  }
  if (cookies.adminToken) {
    return { token: cookies.adminToken, type: "admin" };
  }
  return { token: null, type: null };
}

function euclideanDistance(descriptor1: number[], descriptor2: number[]): number {
  let sum = 0;
  for (let i = 0; i < descriptor1.length; i++) {
    sum += Math.pow(descriptor1[i] - descriptor2[i], 2);
  }
  return Math.sqrt(sum);
}

export async function POST(request: NextRequest) {
  try {
    const { token, type } = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    await connectDB();

    let instructorId: string | null = null;

    if (type === "instructor") {
      const decoded = verifyUserToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }

      const instructor = await getUserByEmail(decoded.email);
      if (!instructor || instructor.role !== "instructor") {
        return NextResponse.json(
          { success: false, message: "Không có quyền truy cập" },
          { status: 403 }
        );
      }
      instructorId = instructor.id;
    } else if (type === "admin") {
      const decoded = verifyToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    const { descriptor, classId, faceImage } = await request.json();

    if (!descriptor || !Array.isArray(descriptor)) {
      return NextResponse.json(
        { success: false, message: "Descriptor không hợp lệ" },
        { status: 400 }
      );
    }

    if (!classId) {
      return NextResponse.json(
        { success: false, message: "Vui lòng chọn lớp học" },
        { status: 400 }
      );
    }

    // Lấy thông tin lớp học
    const classInfo = await getClassById(classId);
    if (!classInfo) {
      return NextResponse.json(
        { success: false, message: "Lớp học không tồn tại" },
        { status: 404 }
      );
    }

    // Kiểm tra quyền: instructor chỉ có thể điểm danh cho lớp của mình
    if (type === "instructor" && classInfo.instructorId !== instructorId) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền điểm danh cho lớp học này" },
        { status: 403 }
      );
    }

    // Lấy danh sách sinh viên trong lớp
    const users = await getUsers();
    const classStudents = users.filter((user: any) =>
      classInfo.studentIds?.includes(user.id)
    );

    // Tìm khuôn mặt khớp trong danh sách sinh viên của lớp
    let bestMatch: any = null;
    let minDistance = Infinity;
    const threshold = 0.6; // Ngưỡng nhận diện

    for (const student of classStudents) {
      if (student.faceDescriptor && student.faceDescriptor.length > 0) {
        const distance = euclideanDistance(descriptor, student.faceDescriptor);
        if (distance < minDistance) {
          minDistance = distance;
          bestMatch = student;
        }
      }
    }

    if (bestMatch && minDistance < threshold) {
      // Kiểm tra xem sinh viên đã điểm danh hôm nay chưa
      const today = new Date().toISOString().split('T')[0];
      const allAttendance = await import("@/lib/db-mongodb").then(m => m.getAttendance());
      const todayAttendance = allAttendance.filter(
        (record: any) =>
          record.userId === bestMatch.id &&
          record.classId === classId &&
          record.date === today
      );

      if (todayAttendance.length > 0) {
        return NextResponse.json(
          {
            success: false,
            message: `${bestMatch.name} đã điểm danh hôm nay rồi`,
            userName: bestMatch.name,
          },
          { status: 400 }
        );
      }

      // Ghi nhận điểm danh với ảnh khuôn mặt tại thời điểm điểm danh
      await createAttendance({
        userId: bestMatch.id,
        userName: bestMatch.name,
        classId: classInfo.id,
        className: classInfo.name,
        method: "face" as const,
        timestamp: new Date(),
        date: today,
        faceImage: faceImage || null, // Lưu ảnh tại thời điểm điểm danh
      });

      return NextResponse.json({
        success: true,
        userName: bestMatch.name,
        studentId: bestMatch.studentId || "",
        message: `Điểm danh thành công cho ${bestMatch.name}`,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Không nhận diện được khuôn mặt. Vui lòng đảm bảo sinh viên đã đăng ký khuôn mặt và đang trong lớp học này.",
        },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error("Error in instructor face attendance:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

