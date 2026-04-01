import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";
import { getUserByEmail } from "@/lib/db-mongodb";
import connectDB from "@/lib/mongodb";

function getTokenFromRequest(request: NextRequest): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";").reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split("=");
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);

  // Hỗ trợ cả userToken và instructorToken (cùng format)
  return cookies.userToken || cookies.instructorToken || null;
}

// GET: Lấy thông tin profile của sinh viên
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
    
    // Tìm user theo email vì userId có thể là UUID không phải ObjectId
    const user = await getUserByEmail(decoded.email);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Người dùng không tồn tại" },
        { status: 404 }
      );
    }

    // Trả về thông tin user (không bao gồm password và faceDescriptor)
    const { password, faceDescriptor, ...safeUser } = user as any;

    return NextResponse.json({
      success: true,
      user: {
        ...safeUser,
        hasFaceRegistered: !!faceDescriptor && faceDescriptor.length > 0,
        // Giữ lại faceImage để hiển thị ảnh đã đăng ký
        faceImage: (user as any).faceImage || null,
      },
    });
  } catch (error) {
    console.error("Error getting user profile:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

