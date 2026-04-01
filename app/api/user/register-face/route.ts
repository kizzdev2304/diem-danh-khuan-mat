import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";
import { getUserById } from "@/lib/db-mongodb";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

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

// POST: Đăng ký khuôn mặt cho sinh viên
export async function POST(request: NextRequest) {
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

    const { descriptor, faceImage } = await request.json();

    if (!descriptor || !Array.isArray(descriptor) || descriptor.length === 0) {
      return NextResponse.json(
        { success: false, message: "Dữ liệu khuôn mặt không hợp lệ" },
        { status: 400 }
      );
    }

    await connectDB();
    
    // Tìm user theo email vì userId có thể là UUID không phải ObjectId
    const { getUserByEmail } = await import("@/lib/db-mongodb");
    const user = await getUserByEmail(decoded.email);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Người dùng không tồn tại" },
        { status: 404 }
      );
    }

    // Cập nhật face descriptor và ảnh - tìm theo email hoặc id
    const updateData: any = { faceDescriptor: descriptor };
    if (faceImage) {
      updateData.faceImage = faceImage;
    }
    
    await User.findOneAndUpdate(
      { email: decoded.email },
      updateData,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      message: "Đăng ký khuôn mặt thành công",
    });
  } catch (error) {
    console.error("Error registering face:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

