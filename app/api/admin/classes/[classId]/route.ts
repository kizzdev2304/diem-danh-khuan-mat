import { NextRequest, NextResponse } from "next/server";
import { getClasses, getUsers, getUserById, getClassById, updateClass, deleteClass } from "@/lib/db-mongodb";
import { verifyToken } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Class from "@/models/Class";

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

// PUT: Cập nhật lớp học
export async function PUT(
  request: NextRequest,
  { params }: { params: { classId: string } }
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

    await connectDB();
    const existingClass = await getClassById(params.classId);

    if (!existingClass) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy lớp học" },
        { status: 404 }
      );
    }

    const { name, code, description, instructorId, studentIds, schedule } =
      await request.json();

    const updates: any = {};
    if (name) updates.name = name;
    if (code) {
      // Kiểm tra mã lớp học trùng (nếu đổi)
      if (code !== existingClass.code) {
        const duplicate = await Class.findOne({ code, _id: { $ne: params.classId } });
        if (duplicate) {
          return NextResponse.json(
            { success: false, message: "Mã lớp học đã tồn tại" },
            { status: 400 }
          );
        }
      }
      updates.code = code;
    }
    if (description !== undefined) updates.description = description;
    if (studentIds) updates.studentIds = studentIds;
    if (schedule) updates.schedule = schedule;

    // Nếu đổi giảng viên, kiểm tra quyền
    if (instructorId && instructorId !== existingClass.instructorId) {
      const instructor = await getUserById(instructorId);
      if (!instructor || (instructor.role !== "instructor" && instructor.role !== "admin")) {
        return NextResponse.json(
          { success: false, message: "Giảng viên không tồn tại hoặc không có quyền" },
          { status: 400 }
        );
      }
      updates.instructorId = instructorId;
      updates.instructorName = instructor.name;
    }

    const updated = await updateClass(params.classId, updates);

    return NextResponse.json({
      success: true,
      class: updated,
      message: "Cập nhật lớp học thành công",
    });
  } catch (error) {
    console.error("Error updating class:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

// DELETE: Xóa lớp học
export async function DELETE(
  request: NextRequest,
  { params }: { params: { classId: string } }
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

    await connectDB();
    const deleted = await deleteClass(params.classId);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy lớp học" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Xóa lớp học thành công",
    });
  } catch (error) {
    console.error("Error deleting class:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

