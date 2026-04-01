import { NextRequest, NextResponse } from "next/server";
import { verifyToken, verifyUserToken } from "@/lib/auth";
import { getClassById, getAttendance, getUserByEmail } from "@/lib/db-mongodb";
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

// GET: Lấy lịch sử điểm danh của lớp học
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

    // Lấy tất cả attendance records của lớp này
    const allAttendance = await getAttendance();
    const classAttendance = allAttendance.filter(
      (record: any) => record.classId === params.classId
    );

    // Ưu tiên lấy faceImage từ Attendance record (ảnh tại thời điểm điểm danh)
    // Nếu không có, mới lấy từ User model (ảnh đã đăng ký)
    const User = (await import("@/models/User")).default;
    const allUsersRaw = await User.find({}).lean();
    const allUsers = allUsersRaw.map((user: any) => ({
      ...user,
      id: user._id.toString(),
      faceImage: user.faceImage || null,
    }));
    const userMap = new Map(allUsers.map((user: any) => [user.id, user]));

    // Thêm faceImage vào mỗi record nếu method là "face"
    // Ưu tiên faceImage từ Attendance record, nếu không có thì lấy từ User
    const enrichedAttendance = classAttendance.map((record: any) => {
      const user = userMap.get(record.userId);
      // Ưu tiên faceImage từ record (ảnh tại thời điểm điểm danh)
      // Nếu không có, lấy từ user (ảnh đã đăng ký)
      const faceImage = record.method === "face" 
        ? (record.faceImage || user?.faceImage || null)
        : null;
      return {
        ...record,
        faceImage: faceImage,
      };
    });

    // Nhóm theo ngày và session (có thể dùng timestamp hoặc date)
    const attendanceByDate: Record<string, any[]> = {};
    
    enrichedAttendance.forEach((record: any) => {
      const date = record.date || new Date(record.timestamp).toISOString().split('T')[0];
      if (!attendanceByDate[date]) {
        attendanceByDate[date] = [];
      }
      attendanceByDate[date].push(record);
    });

    // Sắp xếp theo ngày mới nhất
    const sortedDates = Object.keys(attendanceByDate).sort((a, b) => 
      new Date(b).getTime() - new Date(a).getTime()
    );

    // Tạo danh sách attendance theo ngày
    const attendanceHistory = sortedDates.map(date => ({
      date,
      records: attendanceByDate[date].sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
      total: attendanceByDate[date].length,
    }));

    return NextResponse.json({
      success: true,
      attendance: attendanceHistory,
      totalRecords: classAttendance.length,
    });
  } catch (error) {
    console.error("Error getting class attendance:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

