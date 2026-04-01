import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";
import { getAttendance } from "@/lib/db-mongodb";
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

// GET: Lấy lịch sử điểm danh của sinh viên
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    const decoded = verifyUserToken(token);
    if (!decoded) {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    await connectDB();
    
    // Lấy user từ email để có MongoDB ObjectId
    const { getUserByEmail } = await import("@/lib/db-mongodb");
    const user = await getUserByEmail(decoded.email);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Người dùng không tồn tại" },
        { status: 404 }
      );
    }
    
    const attendance = await getAttendance();

    // Lọc theo userId của sinh viên (sử dụng MongoDB ObjectId)
    const userAttendance = attendance.filter(
      (record: any) => record.userId === user.id
    );

    // Sắp xếp theo thời gian mới nhất
    const sortedAttendance = userAttendance.sort(
      (a: any, b: any) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return NextResponse.json({
      success: true,
      attendance: sortedAttendance,
    });
  } catch (error) {
    console.error("Error getting user attendance:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

