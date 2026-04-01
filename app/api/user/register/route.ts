import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/db-mongodb";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, studentId } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập đầy đủ thông tin" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Mật khẩu phải có ít nhất 6 ký tự" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if email already exists
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email đã tồn tại" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate QR code
    const qrCode = `ATTENDANCE_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    // Create new user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      studentId: studentId || "",
      qrCode,
      status: "pending",
      role: "user",
    });

    return NextResponse.json({
      success: true,
      message: "Đăng ký thành công. Tài khoản đang chờ phê duyệt từ admin.",
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi server" },
      { status: 500 }
    );
  }
}

