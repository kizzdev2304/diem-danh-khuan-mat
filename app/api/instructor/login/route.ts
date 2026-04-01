import { NextRequest, NextResponse } from "next/server";
import { verifyUser, generateUserToken } from "@/lib/auth";
import { isRateLimited, getClientIp } from "@/lib/api-utils";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: max 5 login attempts per minute per IP
    const clientIp = getClientIp(request);
    if (isRateLimited(`login:instructor:${clientIp}`, 5, 60000)) {
      return NextResponse.json(
        { success: false, message: "Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau 1 phút." },
        { status: 429 }
      );
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập đầy đủ thông tin" },
        { status: 400 }
      );
    }

    const user = await verifyUser(email, password);

    if (user) {
      // Kiểm tra role phải là instructor
      if (user.role !== "instructor") {
        return NextResponse.json(
          {
            success: false,
            message: "Tài khoản này không phải là tài khoản giảng viên",
          },
          { status: 403 }
        );
      }

      // Kiểm tra trạng thái phê duyệt
      if (user.status === "pending") {
        return NextResponse.json(
          {
            success: false,
            message: "Tài khoản của bạn đang chờ phê duyệt từ admin. Vui lòng thử lại sau.",
          },
          { status: 403 }
        );
      }

      if (user.status === "rejected") {
        return NextResponse.json(
          {
            success: false,
            message: "Tài khoản của bạn đã bị từ chối. Vui lòng liên hệ admin.",
          },
          { status: 403 }
        );
      }

      const token = generateUserToken(user.id, user.email);
      return NextResponse.json({
        success: true,
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        message: "Đăng nhập thành công",
      });
    } else {
      return NextResponse.json(
        { success: false, message: "Email hoặc mật khẩu không đúng" },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error("Error in instructor login:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

