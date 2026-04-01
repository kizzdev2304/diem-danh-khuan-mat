import { NextRequest, NextResponse } from "next/server";
import { getClasses, getUsers, getUserById, createClass, getUserByEmail } from "@/lib/db-mongodb";
import { verifyToken, verifyUserToken } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Class from "@/models/Class";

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

// GET: Lấy danh sách lớp học
export async function GET(request: NextRequest) {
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

    const classes = await getClasses();
    const users = await getUsers();

    // Lọc classes theo instructorId nếu là instructor
    let filteredClasses = classes;
    if (instructorId) {
      filteredClasses = classes.filter((cls: any) => cls.instructorId === instructorId);
    }

    // Enrich với thông tin giảng viên và số lượng sinh viên
    const enrichedClasses = filteredClasses.map((cls: any) => {
      const instructor = users.find((u: any) => u.id === cls.instructorId);
      return {
        ...cls,
        instructorName: instructor?.name || cls.instructorName,
        studentCount: cls.studentIds?.length || 0,
      };
    });

    return NextResponse.json({
      success: true,
      classes: enrichedClasses,
    });
  } catch (error) {
    console.error("Error getting classes:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

// POST: Tạo lớp học mới
export async function POST(request: NextRequest) {
  try {
    const { token, type } = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    await connectDB();

    let instructorId: string = "";
    let instructorName: string = "";

    if (type === "instructor") {
      // Xác thực instructor token
      const decoded = verifyUserToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }

      // Lấy thông tin instructor từ User model
      const instructor = await getUserByEmail(decoded.email);
      if (!instructor || instructor.role !== "instructor") {
        return NextResponse.json(
          { success: false, message: "Không có quyền truy cập" },
          { status: 403 }
        );
      }

      instructorId = instructor.id;
      instructorName = instructor.name;
    } else if (type === "admin") {
      // Xác thực admin token
      const decoded = verifyToken(token);
      if (!decoded) {
        return NextResponse.json(
          { success: false, message: "Token không hợp lệ" },
          { status: 401 }
        );
      }
      // Admin có thể chỉ định instructorId
    } else {
      return NextResponse.json(
        { success: false, message: "Token không hợp lệ" },
        { status: 401 }
      );
    }

    const { name, code, description, instructorId: providedInstructorId, studentIds, schedule } =
      await request.json();

    if (!name || !code) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập đầy đủ thông tin (tên lớp và mã lớp)" },
        { status: 400 }
      );
    }

    // Nếu là admin, có thể chỉ định instructorId, nếu không thì dùng instructorId của instructor đang đăng nhập
    let finalInstructorId: string = "";

    if (type === "admin") {
      if (providedInstructorId) {
        // Admin chỉ định instructorId
        finalInstructorId = providedInstructorId;
        const instructor = await getUserById(providedInstructorId);
        if (!instructor || (instructor.role !== "instructor" && instructor.role !== "admin")) {
          return NextResponse.json(
            { success: false, message: "Giảng viên không tồn tại hoặc không có quyền" },
            { status: 400 }
          );
        }
        instructorName = instructor.name;
      } else {
        return NextResponse.json(
          { success: false, message: "Admin phải chỉ định giảng viên cho lớp học" },
          { status: 400 }
        );
      }
    } else {
      // Instructor tự tạo lớp, dùng instructorId của chính họ
      finalInstructorId = instructorId || "";
    }
    
    // Kiểm tra mã lớp học đã tồn tại chưa
    const existingClass = await Class.findOne({ code });
    if (existingClass) {
      return NextResponse.json(
        { success: false, message: "Mã lớp học đã tồn tại" },
        { status: 400 }
      );
    }

    const newClass = await createClass({
      name,
      code,
      description: description || "",
      instructorId: finalInstructorId,
      instructorName: instructorName,
      studentIds: studentIds || [],
      schedule: schedule || undefined,
    });

    return NextResponse.json({
      success: true,
      class: {
        id: newClass.id,
        name: newClass.name,
        code: newClass.code,
        description: newClass.description,
        instructorId: newClass.instructorId,
        instructorName: newClass.instructorName,
        studentIds: newClass.studentIds,
        schedule: newClass.schedule,
        createdAt: newClass.createdAt,
        updatedAt: newClass.updatedAt,
      },
      message: "Tạo lớp học thành công",
    });
  } catch (error) {
    console.error("Error creating class:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

