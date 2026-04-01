"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { formatDate } from "@/lib/utils";

interface User {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  status: "pending" | "approved" | "rejected";
  role?: "user" | "admin" | "instructor";
  createdAt: string;
}

interface Class {
  id: string;
  name: string;
  code: string;
  description?: string;
  instructorId: string;
  instructorName: string;
  studentCount?: number;
  schedule?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room?: string;
  };
  createdAt: string;
}

interface Attendance {
  id: string;
  userId: string;
  userName: string;
  method: "face" | "qr";
  timestamp: string;
  date: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [instructors, setInstructors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "users" | "attendance" | "pending" | "classes"
  >("pending");

  useEffect(() => {
    const token = Cookies.get("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const [usersRes, attendanceRes, classesRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/attendance"),
        fetch("/api/admin/classes"),
      ]);

      const usersData = await usersRes.json();
      const attendanceData = await attendanceRes.json();
      const classesData = await classesRes.json();

      if (usersData.success) {
        setUsers(usersData.users);
        // Lọc danh sách giảng viên
        setInstructors(
          usersData.users.filter(
            (u: User) => u.role === "instructor" || u.role === "admin"
          )
        );
      }
      if (attendanceData.success) setAttendance(attendanceData.attendance);
      if (classesData.success) setClasses(classesData.classes);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Cookies.remove("adminToken");
    router.push("/admin/login");
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa người dùng này?")) return;

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (data.success) {
        setUsers(users.filter((u) => u.id !== userId));
      } else {
        alert(data.message || "Lỗi khi xóa người dùng");
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/approve`, {
        method: "POST",
      });

      const data = await response.json();
      if (data.success) {
        fetchData(); // Refresh data
        alert("Đã phê duyệt tài khoản thành công");
      } else {
        alert(data.message || "Lỗi khi phê duyệt");
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  const handleRejectUser = async (userId: string) => {
    if (!confirm("Bạn có chắc chắn muốn từ chối tài khoản này?")) return;

    try {
      const response = await fetch(`/api/admin/users/${userId}/reject`, {
        method: "POST",
      });

      const data = await response.json();
      if (data.success) {
        fetchData(); // Refresh data
        alert("Đã từ chối tài khoản");
      } else {
        alert(data.message || "Lỗi khi từ chối");
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  const handleDeleteClass = async (classId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa lớp học này?")) return;

    try {
      const response = await fetch(`/api/admin/classes/${classId}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (data.success) {
        fetchData(); // Refresh data
        alert("Đã xóa lớp học thành công");
      } else {
        alert(data.message || "Lỗi khi xóa lớp học");
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  const handleChangeRole = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await response.json();
      if (data.success) {
        fetchData(); // Refresh data
        alert("Đã cập nhật vai trò thành công");
      } else {
        alert(data.message || "Lỗi khi cập nhật vai trò");
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  const handleAssignInstructor = async (
    classId: string,
    instructorId: string
  ) => {
    try {
      const response = await fetch(`/api/admin/classes/${classId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instructorId }),
      });

      const data = await response.json();
      if (data.success) {
        fetchData(); // Refresh data
        alert("Đã giao lớp học cho giảng viên thành công");
      } else {
        alert(data.message || "Lỗi khi giao lớp học");
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f5f5" }}>
      {/* Sidebar */}
      <div
        style={{
          width: "280px",
          background: "#1e3a8a",
          color: "white",
          padding: "20px 0",
          position: "fixed",
          height: "100vh",
          overflowY: "auto",
        }}
      >
        <div style={{ padding: "0 20px", marginBottom: "30px" }}>
          <h1
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              marginBottom: "5px",
            }}
          >
            Hệ thống điểm danh
          </h1>
          <p style={{ fontSize: "14px", opacity: 0.8 }}>Admin Dashboard</p>
        </div>

        <nav style={{ padding: "0 10px" }}>
          <div
            onClick={() => setActiveTab("attendance")}
            style={{
              padding: "12px 20px",
              margin: "5px 0",
              borderRadius: "8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background:
                activeTab === "attendance" ? "#3b82f6" : "transparent",
              transition: "all 0.3s",
            }}
          >
            <span style={{ fontSize: "20px" }}>📊</span>
            <span
              style={{
                fontSize: "16px",
                fontWeight: activeTab === "attendance" ? "600" : "400",
              }}
            >
              Lịch sử điểm danh
            </span>
          </div>

          <div
            onClick={() => setActiveTab("pending")}
            style={{
              padding: "12px 20px",
              margin: "5px 0",
              borderRadius: "8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background: activeTab === "pending" ? "#3b82f6" : "transparent",
              transition: "all 0.3s",
              position: "relative",
            }}
          >
            <span style={{ fontSize: "20px" }}>✅</span>
            <span
              style={{
                fontSize: "16px",
                fontWeight: activeTab === "pending" ? "600" : "400",
              }}
            >
              Phê duyệt tài khoản
            </span>
            {users.filter((u) => u.status === "pending").length > 0 && (
              <span
                style={{
                  marginLeft: "auto",
                  background: "#ef4444",
                  color: "white",
                  borderRadius: "50%",
                  width: "22px",
                  height: "22px",
                  fontSize: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                }}
              >
                {users.filter((u) => u.status === "pending").length}
              </span>
            )}
          </div>

          <div
            onClick={() => setActiveTab("classes")}
            style={{
              padding: "12px 20px",
              margin: "5px 0",
              borderRadius: "8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background: activeTab === "classes" ? "#3b82f6" : "transparent",
              transition: "all 0.3s",
            }}
          >
            <span style={{ fontSize: "20px" }}>📚</span>
            <span
              style={{
                fontSize: "16px",
                fontWeight: activeTab === "classes" ? "600" : "400",
              }}
            >
              Quản lý lớp học
            </span>
          </div>

          <div
            onClick={() => setActiveTab("users")}
            style={{
              padding: "12px 20px",
              margin: "5px 0",
              borderRadius: "8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background: activeTab === "users" ? "#3b82f6" : "transparent",
              transition: "all 0.3s",
            }}
          >
            <span style={{ fontSize: "20px" }}>👥</span>
            <span
              style={{
                fontSize: "16px",
                fontWeight: activeTab === "users" ? "600" : "400",
              }}
            >
              Quản lý người dùng
            </span>
          </div>
        </nav>

        <div
          style={{
            padding: "20px",
            marginTop: "auto",
            borderTop: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "12px",
              background: "rgba(255,255,255,0.1)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
            }}
          >
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: "280px", flex: 1, padding: "30px" }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <h1 style={{ fontSize: "32px", marginBottom: "30px" }}>
            Quản lý hệ thống
          </h1>

          {activeTab === "pending" && (
            <div>
              <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>
                Phê duyệt tài khoản đăng ký
              </h2>
              {users.filter((u) => u.status === "pending").length === 0 ? (
                <p>Không có tài khoản nào chờ phê duyệt</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>STT</th>
                        <th>Tên</th>
                        <th>Email</th>
                        <th>Mã sinh viên</th>
                        <th>Ngày đăng ký</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users
                        .filter((u) => u.status === "pending")
                        .map((user, index) => (
                          <tr key={user.id}>
                            <td>{index + 1}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.studentId || "-"}</td>
                            <td>{formatDate(user.createdAt)}</td>
                            <td>
                              <div style={{ display: "flex", gap: "8px" }}>
                                <button
                                  onClick={() => handleApproveUser(user.id)}
                                  className="btn btn-primary"
                                  style={{
                                    padding: "6px 12px",
                                    fontSize: "14px",
                                  }}
                                >
                                  Phê duyệt
                                </button>
                                <button
                                  onClick={() => handleRejectUser(user.id)}
                                  className="btn btn-danger"
                                  style={{
                                    padding: "6px 12px",
                                    fontSize: "14px",
                                  }}
                                >
                                  Từ chối
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "attendance" && (
            <div>
              <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>
                Lịch sử điểm danh
              </h2>
              {attendance.length === 0 ? (
                <p>Chưa có lịch sử điểm danh</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>STT</th>
                        <th>Tên người dùng</th>
                        <th>Phương thức</th>
                        <th>Thời gian</th>
                        <th>Ngày</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map((record, index) => (
                        <tr key={record.id}>
                          <td>{index + 1}</td>
                          <td>{record.userName}</td>
                          <td>
                            <span
                              style={{
                                padding: "4px 8px",
                                borderRadius: "4px",
                                background:
                                  record.method === "face"
                                    ? "#d4edda"
                                    : "#cce5ff",
                                color:
                                  record.method === "face"
                                    ? "#155724"
                                    : "#004085",
                              }}
                            >
                              {record.method === "face"
                                ? "Khuôn mặt"
                                : "QR Code"}
                            </span>
                          </td>
                          <td>{formatDate(record.timestamp)}</td>
                          <td>{record.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "users" && (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h2 style={{ fontSize: "24px" }}>Quản lý người dùng</h2>
                <Link href="/admin/users/add" className="btn btn-primary">
                  Thêm người dùng
                </Link>
              </div>
              {users.length === 0 ? (
                <p>Chưa có người dùng nào</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>STT</th>
                        <th>Tên</th>
                        <th>Email</th>
                        <th>Mã sinh viên</th>
                        <th>Vai trò</th>
                        <th>Trạng thái</th>
                        <th>Ngày tạo</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user, index) => (
                        <tr key={user.id}>
                          <td>{index + 1}</td>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>{user.studentId || "-"}</td>
                          <td>
                            <span
                              style={{
                                padding: "4px 8px",
                                borderRadius: "4px",
                                background:
                                  user.role === "admin"
                                    ? "#d1ecf1"
                                    : user.role === "instructor"
                                    ? "#d4edda"
                                    : "#e2e3e5",
                                color:
                                  user.role === "admin"
                                    ? "#0c5460"
                                    : user.role === "instructor"
                                    ? "#155724"
                                    : "#383d41",
                              }}
                            >
                              {user.role === "admin"
                                ? "Admin"
                                : user.role === "instructor"
                                ? "Giảng viên"
                                : "Sinh viên"}
                            </span>
                          </td>
                          <td>
                            <span
                              style={{
                                padding: "4px 8px",
                                borderRadius: "4px",
                                background:
                                  user.status === "approved"
                                    ? "#d4edda"
                                    : user.status === "pending"
                                    ? "#fff3cd"
                                    : "#f8d7da",
                                color:
                                  user.status === "approved"
                                    ? "#155724"
                                    : user.status === "pending"
                                    ? "#856404"
                                    : "#721c24",
                              }}
                            >
                              {user.status === "approved"
                                ? "Đã phê duyệt"
                                : user.status === "pending"
                                ? "Chờ phê duyệt"
                                : "Đã từ chối"}
                            </span>
                          </td>
                          <td>{formatDate(user.createdAt)}</td>
                          <td>
                            <div
                              style={{
                                display: "flex",
                                gap: "8px",
                                flexWrap: "wrap",
                              }}
                            >
                              <select
                                value={user.role || "user"}
                                onChange={(e) =>
                                  handleChangeRole(user.id, e.target.value)
                                }
                                className="input"
                                style={{
                                  padding: "6px 12px",
                                  fontSize: "14px",
                                  minWidth: "120px",
                                }}
                              >
                                <option value="user">Sinh viên</option>
                                <option value="instructor">Giảng viên</option>
                                <option value="admin">Admin</option>
                              </select>
                              <Link
                                href={`/admin/users/add/register-face?userId=${user.id}`}
                                className="btn btn-primary"
                                style={{
                                  padding: "6px 12px",
                                  fontSize: "14px",
                                  textDecoration: "none",
                                }}
                              >
                                Đăng ký khuôn mặt
                              </Link>
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="btn btn-danger"
                                style={{
                                  padding: "6px 12px",
                                  fontSize: "14px",
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "classes" && (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h2 style={{ fontSize: "24px" }}>Quản lý lớp học</h2>
                <Link href="/admin/classes/add" className="btn btn-primary">
                  Tạo lớp học
                </Link>
              </div>
              {classes.length === 0 ? (
                <p>Chưa có lớp học nào</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>STT</th>
                        <th>Mã lớp</th>
                        <th>Tên lớp</th>
                        <th>Giảng viên</th>
                        <th>Số sinh viên</th>
                        <th>Lịch học</th>
                        <th>Ngày tạo</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classes.map((cls, index) => (
                        <tr key={cls.id}>
                          <td>{index + 1}</td>
                          <td>
                            <strong>{cls.code}</strong>
                          </td>
                          <td>{cls.name}</td>
                          <td>
                            <select
                              value={cls.instructorId}
                              onChange={(e) =>
                                handleAssignInstructor(cls.id, e.target.value)
                              }
                              className="input"
                              style={{
                                padding: "6px 12px",
                                fontSize: "14px",
                                minWidth: "150px",
                              }}
                            >
                              {instructors.map((instructor) => (
                                <option
                                  key={instructor.id}
                                  value={instructor.id}
                                >
                                  {instructor.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>{cls.studentCount || 0}</td>
                          <td>
                            {cls.schedule ? (
                              <div style={{ fontSize: "14px" }}>
                                <div>
                                  {
                                    ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][
                                      cls.schedule.dayOfWeek || 0
                                    ]
                                  }
                                </div>
                                <div>
                                  {cls.schedule.startTime} -{" "}
                                  {cls.schedule.endTime}
                                </div>
                                {cls.schedule.room && (
                                  <div style={{ color: "#666" }}>
                                    {cls.schedule.room}
                                  </div>
                                )}
                              </div>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td>{formatDate(cls.createdAt)}</td>
                          <td>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <Link
                                href={`/admin/classes/${cls.id}/edit`}
                                className="btn btn-primary"
                                style={{
                                  padding: "6px 12px",
                                  fontSize: "14px",
                                  textDecoration: "none",
                                }}
                              >
                                Sửa
                              </Link>
                              <button
                                onClick={() => handleDeleteClass(cls.id)}
                                className="btn btn-danger"
                                style={{
                                  padding: "6px 12px",
                                  fontSize: "14px",
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
