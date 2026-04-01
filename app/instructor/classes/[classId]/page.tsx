"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { formatDate } from "@/lib/utils";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { PageLoader } from "@/components/ui/Loading";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Modal } from "@/components/ui/Modal";

interface Student {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  status: string;
}

interface ClassInfo {
  id: string;
  name: string;
  code: string;
  instructorId: string;
}

interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  method: "face" | "qr" | "code";
  timestamp: string;
  date: string;
  faceImage?: string | null;
}

interface AttendanceByDate {
  date: string;
  records: AttendanceRecord[];
  total: number;
}

export default function ClassDetail() {
  const router = useRouter();
  const params = useParams();
  const classId = params.classId as string;
  const [students, setStudents] = useState<Student[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceByDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [activeTab, setActiveTab] = useState<"students" | "attendance">("students");
  const [selectedFaceImage, setSelectedFaceImage] = useState<string | null>(null);
  const [showFaceModal, setShowFaceModal] = useState(false);

  useEffect(() => {
    const instructorToken = Cookies.get("instructorToken");
    const adminToken = Cookies.get("adminToken");

    if (!instructorToken && !adminToken) {
      router.push("/instructor/login");
      return;
    }
    setIsAuthenticated(true);
    fetchData();
  }, [router, classId]);

  const fetchData = async () => {
    try {
      const [studentsRes, attendanceRes] = await Promise.all([
        fetch(`/api/instructor/classes/${classId}/students`, {
          credentials: "include",
        }),
        fetch(`/api/instructor/classes/${classId}/attendance`, {
          credentials: "include",
        }),
      ]);

      const studentsData = await studentsRes.json();
      const attendanceData = await attendanceRes.json();

      if (studentsData.success) {
        setStudents(studentsData.students);
        setClassInfo(studentsData.class);
      } else {
        setMessage(studentsData.message || "Lỗi khi tải dữ liệu");
        setMessageType("error");
      }

      if (attendanceData.success) {
        setAttendanceHistory(attendanceData.attendance);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setMessage("Lỗi kết nối. Vui lòng thử lại.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAttendance = async () => {
    if (!classId) return;

    setCreating(true);
    setMessage("");

    try {
      const response = await fetch("/api/instructor/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          classId: classId,
          durationMinutes: 60,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Redirect đến trang sessions với lớp đã chọn
        router.push(`/instructor/sessions?classId=${classId}`);
      } else {
        setMessage(data.message || "Tạo điểm danh thất bại");
        setMessageType("error");
      }
    } catch (error) {
      setMessage("Lỗi kết nối. Vui lòng thử lại.");
      setMessageType("error");
    } finally {
      setCreating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return { variant: "success" as const, label: "Đã phê duyệt" };
      case "pending":
        return { variant: "warning" as const, label: "Chờ phê duyệt" };
      case "rejected":
        return { variant: "danger" as const, label: "Đã từ chối" };
      default:
        return { variant: "default" as const, label: status };
    }
  };

  const getMethodBadge = (method: string) => {
    switch (method) {
      case "face":
        return { variant: "success" as const, label: "Khuôn mặt" };
      case "qr":
        return { variant: "primary" as const, label: "QR Code" };
      case "code":
        return { variant: "warning" as const, label: "Mã số" };
      default:
        return { variant: "default" as const, label: method };
    }
  };

  if (!isAuthenticated || loading) {
    return <PageLoader />;
  }

  return (
    <AppLayout role="instructor">
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <Link
            href="/instructor/classes"
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium mb-4 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Quay lại danh sách lớp học
          </Link>
          <Header
            title={classInfo?.name || "Chi tiết lớp học"}
            subtitle={classInfo ? `Mã lớp: ${classInfo.code}` : ""}
            actions={
              <Button
                variant="primary"
                onClick={handleCreateAttendance}
                isLoading={creating}
                disabled={creating}
                leftIcon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                }
              >
                {creating ? "Đang tạo..." : "Tạo điểm danh"}
              </Button>
            }
          />
        </div>

        {/* Message */}
        {message && (
          <Alert
            type={messageType}
            message={message}
            dismissible
            onClose={() => setMessage("")}
          />
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-primary-600 dark:text-primary-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Tổng sinh viên</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {students.length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-green-600 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Đã phê duyệt</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {students.filter((s) => s.status === "approved").length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-600 dark:text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Lượt điểm danh</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {attendanceHistory.reduce((sum, item) => sum + item.total, 0)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-700">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("students")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "students"
                  ? "border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
                Danh sách sinh viên ({students.length})
              </div>
            </button>

            <button
              onClick={() => setActiveTab("attendance")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "attendance"
                  ? "border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                Lịch sử điểm danh (
                {attendanceHistory.reduce((sum, item) => sum + item.total, 0)})
              </div>
            </button>
          </div>
        </div>

        {/* Students Tab */}
        {activeTab === "students" && (
          <Card>
            <CardHeader>
              <CardTitle>Danh sách sinh viên</CardTitle>
              <CardDescription>
                Quản lý sinh viên trong lớp học {classInfo?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {students.length === 0 ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
                    <svg
                      className="w-8 h-8 text-slate-400 dark:text-slate-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">
                    Chưa có sinh viên nào
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Lớp học chưa có sinh viên được phân công
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>STT</TableHead>
                        <TableHead>Họ và tên</TableHead>
                        <TableHead>Mã sinh viên</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Trạng thái</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student, index) => {
                        const statusBadge = getStatusBadge(student.status);
                        return (
                          <TableRow key={student.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>
                              <code className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-sm">
                                {student.studentId || "Chưa có"}
                              </code>
                            </TableCell>
                            <TableCell className="text-sm">{student.email}</TableCell>
                            <TableCell>
                              <Badge variant={statusBadge.variant} size="sm">
                                {statusBadge.label}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Attendance History Tab */}
        {activeTab === "attendance" && (
          <div className="space-y-6">
            {attendanceHistory.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
                    <svg
                      className="w-8 h-8 text-slate-400 dark:text-slate-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">
                    Chưa có lịch sử điểm danh
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Chưa có sinh viên nào điểm danh trong lớp này
                  </p>
                </CardContent>
              </Card>
            ) : (
              attendanceHistory.map((dayData) => (
                <Card key={dayData.date}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{formatDate(dayData.date)}</CardTitle>
                      <Badge variant="primary" size="md">
                        {dayData.total} lượt điểm danh
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>STT</TableHead>
                            <TableHead>Họ và tên</TableHead>
                            <TableHead>Phương thức</TableHead>
                            <TableHead>Thời gian</TableHead>
                            <TableHead className="text-right">Hành động</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dayData.records.map((record, index) => {
                            const methodBadge = getMethodBadge(record.method);
                            return (
                              <TableRow key={record.id}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell className="font-medium">
                                  {record.userName}
                                </TableCell>
                                <TableCell>
                                  <Badge variant={methodBadge.variant} size="sm">
                                    {methodBadge.label}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-sm">
                                  {formatDate(record.timestamp)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {record.faceImage && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedFaceImage(record.faceImage!);
                                        setShowFaceModal(true);
                                      }}
                                    >
                                      Xem ảnh
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Face Image Modal */}
        {showFaceModal && selectedFaceImage && (
          <Modal
            isOpen={showFaceModal}
            onClose={() => {
              setShowFaceModal(false);
              setSelectedFaceImage(null);
            }}
            title="Ảnh khuôn mặt điểm danh"
            size="lg"
          >
            <div className="space-y-4">
              <div className="relative bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden">
                <img
                  src={selectedFaceImage}
                  alt="Face attendance"
                  className="w-full h-auto max-h-96 object-contain mx-auto"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowFaceModal(false);
                    setSelectedFaceImage(null);
                  }}
                >
                  Đóng
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AppLayout>
  );
}
