import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";
import { getUserById, getAttendanceSessionByCode, getAttendanceSessionByQrCode, createAttendance } from "@/lib/db-mongodb";
import connectDB from "@/lib/mongodb";

function getTokenFromRequest(request: NextRequest): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";").reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split("=");
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);

  return cookies.userToken || null;
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const token = getTokenFromRequest(request);
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Vui lòng đăng nhập để điểm danh" },
        { status: 401 }
      );
    }

    const decoded = verifyUserToken(token);
    if (!decoded) {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ. Vui lòng đăng nhập lại" },
        { status: 401 }
      );
    }

    const { code, qrCode } = await request.json();

    if (!code && !qrCode) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập mã điểm danh hoặc quét QR code" },
        { status: 400 }
      );
    }

    await connectDB();

    // Tìm session điểm danh
    let session = null;
    if (code) {
      session = await getAttendanceSessionByCode(code);
    } else if (qrCode) {
      session = await getAttendanceSessionByQrCode(qrCode);
    }

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Mã điểm danh không hợp lệ hoặc đã hết hạn" },
        { status: 404 }
      );
    }

    // Kiểm tra session còn active không
    if (session.status !== "active") {
      return NextResponse.json(
        { success: false, message: "Session điểm danh đã đóng" },
        { status: 400 }
      );
    }

    // Kiểm tra thời gian hết hạn
    const now = new Date();
    const expiresAt = new Date(session.expiresAt);
    if (now > expiresAt) {
      return NextResponse.json(
        { success: false, message: "Mã điểm danh đã hết hạn" },
        { status: 400 }
      );
    }

    // Lấy thông tin user theo email
    const { getUserByEmail } = await import("@/lib/db-mongodb");
    const user = await getUserByEmail(decoded.email);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Người dùng không tồn tại" },
        { status: 404 }
      );
    }

    // Kiểm tra user có trong lớp học không
    const { getClassById } = await import("@/lib/db-mongodb");
    const classInfo = await getClassById(session.classId);
    if (classInfo && !classInfo.studentIds.includes(user.id)) {
      return NextResponse.json(
        { success: false, message: "Bạn không thuộc lớp học này" },
        { status: 403 }
      );
    }

    // Kiểm tra đã điểm danh chưa (trong cùng ngày và cùng session)
    const { getAttendance } = await import("@/lib/db-mongodb");
    const today = new Date().toISOString().split("T")[0];
    const attendanceRecords = await getAttendance();
    const existingRecord = attendanceRecords.find(
      (record: any) =>
        record.userId === user.id &&
        record.date === today &&
        record.classId === session.classId
    );

    if (existingRecord) {
      return NextResponse.json(
        { success: false, message: "Bạn đã điểm danh rồi" },
        { status: 400 }
      );
    }

    // Tạo bản ghi điểm danh
    await createAttendance({
      userId: user.id,
      userName: user.name,
      classId: session.classId,
      className: session.className,
      method: qrCode ? "qr" : "code",
      timestamp: new Date(),
      date: today,
    });

    return NextResponse.json({
      success: true,
      message: `Điểm danh thành công! Chào mừng ${user.name}`,
      className: session.className,
    });
  } catch (error) {
    console.error("Error in check-in:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

