import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin, generateToken } from "@/lib/auth";
import { isRateLimited, getClientIp } from "@/lib/api-utils";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: max 5 login attempts per minute per IP
    const clientIp = getClientIp(request);
    if (isRateLimited(`login:admin:${clientIp}`, 5, 60000)) {
      return NextResponse.json(
        { success: false, message: "Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau 1 phút." },
        { status: 429 }
      );
    }

    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập đầy đủ thông tin" },
        { status: 400 }
      );
    }

    const isValid = await verifyAdmin(username, password);

    if (isValid) {
      const token = generateToken(username);
      return NextResponse.json({
        success: true,
        token,
        message: "Đăng nhập thành công",
      });
    } else {
      return NextResponse.json(
        { success: false, message: "Tên đăng nhập hoặc mật khẩu không đúng" },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error("Error in admin login:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}
