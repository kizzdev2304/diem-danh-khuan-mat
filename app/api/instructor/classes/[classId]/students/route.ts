import { NextRequest, NextResponse } from "next/server";
import { verifyToken, verifyUserToken } from "@/lib/auth";
import { getClassById, getUsers, getUserByEmail } from "@/lib/db-mongodb";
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

// GET: Lấy danh sách sinh viên trong lớp học
export async function GET(
  request: NextRequest,
  { params }: { params: { classId: string } }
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

    let instructorId: string | null = null;

    if (type === "instructor") {
      const decoded = verifyUserToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }

      const instructor = await getUserByEmail(decoded.email);
      if (!instructor || instructor.role !== "instructor") {
        return NextResponse.json(
          { success: false, message: "Không có quyền truy cập" },
          { status: 403 }
        );
      }
      instructorId = instructor.id;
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

    // Lấy thông tin lớp học
    const classInfo = await getClassById(params.classId);
    if (!classInfo) {
      return NextResponse.json(
        { success: false, message: "Lớp học không tồn tại" },
        { status: 404 }
      );
    }

    // Kiểm tra quyền: instructor chỉ có thể xem lớp của mình
    if (type === "instructor" && classInfo.instructorId !== instructorId) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xem lớp học này" },
        { status: 403 }
      );
    }

    // Lấy danh sách sinh viên
    const users = await getUsers();
    const students = users.filter((user: any) =>
      classInfo.studentIds?.includes(user.id)
    );

    // Chỉ trả về thông tin cần thiết
    const studentList = students.map((student: any) => ({
      id: student.id,
      name: student.name,
      email: student.email,
      studentId: student.studentId || "",
      status: student.status,
    }));

    return NextResponse.json({
      success: true,
      students: studentList,
      class: {
        id: classInfo.id,
        name: classInfo.name,
        code: classInfo.code,
        instructorId: classInfo.instructorId,
      },
    });
  } catch (error) {
    console.error("Error getting class students:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

