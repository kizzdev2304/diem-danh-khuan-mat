import { NextRequest, NextResponse } from "next/server";
import { getAttendance } from "@/lib/db-mongodb";
import { verifyToken } from "@/lib/auth";
import connectDB from "@/lib/mongodb";

function getTokenFromRequest(request: NextRequest): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";").reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split("=");
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);

  return cookies.adminToken || null;
}

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    await connectDB();
    const attendance = await getAttendance();
    // Sort by timestamp descending (already sorted in getAttendance)
    const sortedAttendance = attendance.map((record: any) => ({
      ...record,
      timestamp: record.timestamp || new Date().toISOString(),
      date: record.date || new Date().toISOString().split('T')[0],
    }));

    return NextResponse.json({
      success: true,
      attendance: sortedAttendance,
    });
  } catch (error) {
    console.error("Error getting attendance:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}
