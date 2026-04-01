import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/db-mongodb";
import { verifyToken } from "@/lib/auth";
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

  return cookies.adminToken || null;
}

// PUT: Cập nhật role của user
export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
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

    const { role } = await request.json();

    if (!role || !["user", "admin", "instructor"].includes(role)) {
      return NextResponse.json(
        { success: false, message: "Role không hợp lệ" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await getUserById(params.userId);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy người dùng" },
        { status: 404 }
      );
    }

    const updated = await User.findByIdAndUpdate(
      params.userId,
      { role: role as "user" | "admin" | "instructor" },
      { new: true }
    ).lean();

    return NextResponse.json({
      success: true,
      message: "Cập nhật vai trò thành công",
      user: {
        id: updated?._id.toString(),
        name: updated?.name,
        email: updated?.email,
        role: updated?.role,
        status: updated?.status,
        studentId: updated?.studentId,
        createdAt: updated?.createdAt?.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error updating user role:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

