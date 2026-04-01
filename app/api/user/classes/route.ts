import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";
import { getClasses } from "@/lib/db-mongodb";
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

// GET: Lấy danh sách lớp học của sinh viên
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
    
    const classes = await getClasses();

    // Lọc các lớp học mà sinh viên đang tham gia (sử dụng MongoDB ObjectId)
    const userClasses = classes.filter((cls: any) =>
      cls.studentIds?.includes(user.id)
    );

    // Sắp xếp theo ngày tạo mới nhất
    const sortedClasses = userClasses.sort(
      (a: any, b: any) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      success: true,
      classes: sortedClasses,
    });
  } catch (error) {
    console.error("Error getting user classes:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

