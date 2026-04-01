import { NextRequest, NextResponse } from "next/server";
import { verifyToken, verifyUserToken } from "@/lib/auth";
import { updateAttendanceSession, deleteAttendanceSession, getUserByEmail } from "@/lib/db-mongodb";
import connectDB from "@/lib/mongodb";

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

// PUT: Cập nhật session (đóng session)
export async function PUT(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { token, type } = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    await connectDB();

    if (type === "instructor") {
      const decoded = verifyUserToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }
      // Kiểm tra quyền instructor (có thể thêm logic kiểm tra session thuộc về instructor)
    } else if (type === "admin") {
      const decoded = verifyToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    const { status } = await request.json();

    const updated = await updateAttendanceSession(params.sessionId, { status });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Session không tồn tại" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      session: updated,
      message: "Cập nhật session thành công",
    });
  } catch (error) {
    console.error("Error updating session:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

// DELETE: Xóa session
export async function DELETE(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { token, type } = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    await connectDB();

    if (type === "instructor") {
      const decoded = verifyUserToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }
    } else if (type === "admin") {
      const decoded = verifyToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    const deleted = await deleteAttendanceSession(params.sessionId);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Session không tồn tại" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Xóa session thành công",
    });
  } catch (error) {
    console.error("Error deleting session:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

