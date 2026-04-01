import { NextRequest, NextResponse } from "next/server";
import { verifyToken, verifyUserToken } from "@/lib/auth";
import { getUserById, getUserByEmail, getClassById, createAttendanceSession, generateAttendanceCode } from "@/lib/db-mongodb";
import connectDB from "@/lib/mongodb";
import { v4 as uuidv4 } from "uuid";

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

// GET: Lấy danh sách session điểm danh của giảng viên
export async function GET(request: NextRequest) {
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
      // Xác thực instructor token
      const decoded = verifyUserToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }

      // Lấy thông tin instructor từ User model
      const instructor = await getUserByEmail(decoded.email);
      if (!instructor || instructor.role !== "instructor") {
        return NextResponse.json(
          { success: false, message: "Không có quyền truy cập" },
          { status: 403 }
        );
      }
      instructorId = instructor.id;
    } else if (type === "admin") {
      // Xác thực admin token (backward compatibility)
      const decoded = verifyToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }
      // Admin có thể xem tất cả sessions
    } else {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    const { getAttendanceSessions } = await import("@/lib/db-mongodb");
    const sessions = await getAttendanceSessions();

    // Lọc theo instructorId nếu là instructor
    const filteredSessions = instructorId
      ? sessions.filter((s: any) => s.instructorId === instructorId)
      : sessions;

    return NextResponse.json({
      success: true,
      sessions: filteredSessions,
    });
  } catch (error) {
    console.error("Error getting sessions:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

// POST: Tạo session điểm danh mới
export async function POST(request: NextRequest) {
  try {
    const { token, type } = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    const { classId, durationMinutes = 60 } = await request.json();

    if (!classId) {
      return NextResponse.json(
        { success: false, message: "Vui lòng chọn lớp học" },
        { status: 400 }
      );
    }

    await connectDB();

    // Lấy thông tin lớp học
    const classInfo = await getClassById(classId);
    if (!classInfo) {
      return NextResponse.json(
        { success: false, message: "Lớp học không tồn tại" },
        { status: 404 }
      );
    }

    let instructorId: string;
    let instructorName: string;
    let isAdmin = false;

    if (type === "instructor") {
      // Xác thực instructor token
      const decoded = verifyUserToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }

      // Lấy thông tin instructor từ User model
      const instructor = await getUserByEmail(decoded.email);
      if (!instructor || instructor.role !== "instructor") {
        return NextResponse.json(
          { success: false, message: "Không có quyền truy cập" },
          { status: 403 }
        );
      }

      instructorId = instructor.id;
      instructorName = instructor.name;

      // Kiểm tra quyền (phải là giảng viên của lớp)
      if (classInfo.instructorId !== instructorId) {
        return NextResponse.json(
          { success: false, message: "Bạn không có quyền tạo session cho lớp học này" },
          { status: 403 }
        );
      }
    } else if (type === "admin") {
      // Xác thực admin token (backward compatibility)
      const decoded = verifyToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }

      // Admin có thể tạo session cho bất kỳ lớp nào
      isAdmin = true;
      instructorId = classInfo.instructorId;
      
      // Lấy tên giảng viên từ User model
      const classInstructor = await getUserById(classInfo.instructorId);
      instructorName = classInstructor?.name || "Giảng viên";
    } else {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    // Tạo mã QR code và mã 5 số
    const qrCode = `ATTENDANCE_SESSION_${uuidv4()}`;
    let code = generateAttendanceCode();
    
    // Đảm bảo mã không trùng
    const { getAttendanceSessionByCode } = await import("@/lib/db-mongodb");
    while (await getAttendanceSessionByCode(code)) {
      code = generateAttendanceCode();
    }

    // Tính thời gian hết hạn
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + durationMinutes);

    // Tạo session
    const session = await createAttendanceSession({
      classId: classInfo.id,
      className: classInfo.name,
      instructorId,
      instructorName,
      qrCode,
      code,
      status: "active",
      expiresAt,
    });

    return NextResponse.json({
      success: true,
      session,
      message: "Tạo session điểm danh thành công",
    });
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

