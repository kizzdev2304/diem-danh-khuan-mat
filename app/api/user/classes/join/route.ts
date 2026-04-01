import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";
import { getClassById, updateClass, getClasses } from "@/lib/db-mongodb";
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

// POST: Sinh viên tham gia lớp học bằng mã lớp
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

    const { classCode } = await request.json();

    if (!classCode) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập mã lớp học" },
        { status: 400 }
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

    // Tìm lớp học theo mã lớp
    const classes = await getClasses();
    const classInfo = classes.find((cls: any) => cls.code === classCode);

    if (!classInfo) {
      return NextResponse.json(
        { success: false, message: "Mã lớp học không tồn tại" },
        { status: 404 }
      );
    }

    // Kiểm tra sinh viên đã tham gia lớp chưa (sử dụng MongoDB ObjectId)
    if (classInfo.studentIds?.includes(user.id)) {
      return NextResponse.json(
        { success: false, message: "Bạn đã tham gia lớp học này rồi" },
        { status: 400 }
      );
    }

    // Thêm sinh viên vào lớp học (sử dụng MongoDB ObjectId)
    const updatedStudentIds = [...(classInfo.studentIds || []), user.id];
    const updated = await updateClass(classInfo.id, {
      studentIds: updatedStudentIds,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Lỗi khi tham gia lớp học" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Đã tham gia lớp học "${classInfo.name}" thành công`,
      class: updated,
    });
  } catch (error) {
    console.error("Error joining class:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

