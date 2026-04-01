"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { QRCodeSVG } from "qrcode.react";
import { formatDate } from "@/lib/utils";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { PageLoader } from "@/components/ui/Loading";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";

interface Class {
  id: string;
  name: string;
  code: string;
  instructorId: string;
}

interface AttendanceSession {
  id: string;
  classId: string;
  className: string;
  qrCode: string;
  code: string;
  status: "active" | "expired" | "closed";
  expiresAt: string;
  createdAt: string;
}

export default function InstructorSessions() {
  const router = useRouter();
  const [classes, setClasses] = useState<Class[]>([]);
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [activeSession, setActiveSession] = useState<AttendanceSession | null>(null);

  useEffect(() => {
    const instructorToken = Cookies.get("instructorToken");
    const adminToken = Cookies.get("adminToken");

    if (!instructorToken && !adminToken) {
      router.push("/instructor/login");
      return;
    }
    setIsAuthenticated(true);
    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const instructorToken = Cookies.get("instructorToken");
      const adminToken = Cookies.get("adminToken");

      const [classesRes, sessionsRes] = await Promise.all([
        fetch("/api/admin/classes", {
          credentials: "include",
        }),
        fetch("/api/instructor/sessions", {
          credentials: "include",
        }),
      ]);

      const classesData = await classesRes.json();
      const sessionsData = await sessionsRes.json();

      if (classesData.success) {
        // Nếu là instructor, chỉ lấy các lớp của instructor đó
        if (instructorToken && !adminToken) {
          try {
            const userRes = await fetch("/api/user/profile", {
              credentials: "include",
            });
            const userData = await userRes.json();
            if (userData.success && userData.user.role === "instructor") {
              const instructorClasses = classesData.classes.filter(
                (cls: Class) => cls.instructorId === userData.user.id
              );
              setClasses(instructorClasses);
            } else {
              setClasses(classesData.classes);
            }
          } catch (error) {
            console.error("Error fetching instructor profile:", error);
            setClasses(classesData.classes);
          }
        } else {
          setClasses(classesData.classes);
        }
      }

      if (sessionsData.success) {
        setSessions(sessionsData.sessions);
        // Tìm session active gần nhất
        const active = sessionsData.sessions.find(
          (s: AttendanceSession) =>
            s.status === "active" && new Date(s.expiresAt) > new Date()
        );
        if (active) {
          setActiveSession(active);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async () => {
    if (!selectedClassId) {
      setMessage("Vui lòng chọn lớp học");
      setMessageType("error");
      return;
    }

    setCreating(true);
    setMessage("");

    try {
      const response = await fetch("/api/instructor/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: selectedClassId,
          durationMinutes,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Tạo session điểm danh thành công!");
        setMessageType("success");
        setActiveSession(data.session);
        fetchData();
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage(data.message || "Tạo session thất bại");
        setMessageType("error");
      }
    } catch (error) {
      setMessage("Lỗi kết nối. Vui lòng thử lại.");
      setMessageType("error");
    } finally {
      setCreating(false);
    }
  };

  const handleCloseSession = async (sessionId: string) => {
    if (!confirm("Bạn có chắc chắn muốn đóng session này?")) return;

    try {
      const response = await fetch(`/api/instructor/sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "closed" }),
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        if (activeSession?.id === sessionId) {
          setActiveSession(null);
        }
      } else {
        alert(data.message || "Lỗi khi đóng session");
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return { variant: "success" as const, label: "Đang hoạt động" };
      case "expired":
        return { variant: "warning" as const, label: "Đã hết hạn" };
      case "closed":
        return { variant: "default" as const, label: "Đã đóng" };
      default:
        return { variant: "default" as const, label: status };
    }
  };

  if (!isAuthenticated || loading) {
    return <PageLoader />;
  }

  return (
    <AppLayout role="instructor">
      <div className="space-y-6">
        {/* Page Header */}
        <Header
          title="Quản lý điểm danh"
          subtitle="Tạo và quản lý các phiên điểm danh cho lớp học"
        />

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Tổng session</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {sessions.length}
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
                <p className="text-sm text-slate-600 dark:text-slate-400">Đang hoạt động</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {sessions.filter((s) => s.status === "active").length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-amber-600 dark:text-amber-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Đã hết hạn</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {sessions.filter((s) => s.status === "expired").length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-slate-600 dark:text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Đã đóng</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {sessions.filter((s) => s.status === "closed").length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Session Form */}
        <Card>
          <CardHeader>
            <CardTitle>Tạo phiên điểm danh mới</CardTitle>
            <CardDescription>
              Chọn lớp học và thời gian hiệu lực để tạo phiên điểm danh
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Chọn lớp học <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="">-- Chọn lớp học --</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Thời gian hiệu lực (phút) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  min="1"
                  max="1440"
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <Button
              variant="primary"
              onClick={handleCreateSession}
              disabled={creating || !selectedClassId}
              isLoading={creating}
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
              {creating ? "Đang tạo..." : "Tạo phiên điểm danh"}
            </Button>
          </CardContent>
        </Card>

        {/* Active Session */}
        {activeSession && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Phiên điểm danh đang hoạt động</CardTitle>
                  <CardDescription>{activeSession.className}</CardDescription>
                </div>
                <Badge variant="success" size="lg">
                  Đang hoạt động
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* QR Code */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Mã QR Code
                  </h3>
                  <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
                    <QRCodeSVG value={activeSession.qrCode} size={200} />
                    <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-4">
                      Quét mã này để điểm danh
                    </p>
                  </div>
                </div>

                {/* 5-digit Code */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Mã số điểm danh
                  </h3>
                  <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg min-h-[280px]">
                    <p className="text-6xl font-bold text-primary-600 dark:text-primary-400 tracking-wider">
                      {activeSession.code}
                    </p>
                    <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-4">
                      Nhập mã này để điểm danh
                    </p>
                  </div>
                </div>
              </div>

              {/* Session Info */}
              <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Thời gian tạo:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {formatDate(activeSession.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Hết hạn lúc:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {formatDate(activeSession.expiresAt)}
                  </span>
                </div>
              </div>

              {/* Close Button */}
              <div className="mt-6 flex justify-end">
                <Button
                  variant="danger"
                  onClick={() => handleCloseSession(activeSession.id)}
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
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  }
                >
                  Đóng phiên điểm danh
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Session History */}
        <Card>
          <CardHeader>
            <CardTitle>Lịch sử phiên điểm danh</CardTitle>
            <CardDescription>Danh sách tất cả các phiên điểm danh đã tạo</CardDescription>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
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
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">
                  Chưa có phiên điểm danh nào
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Tạo phiên điểm danh đầu tiên của bạn ở bên trên
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lớp học</TableHead>
                      <TableHead>Mã session</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead>Thời gian tạo</TableHead>
                      <TableHead>Hết hạn</TableHead>
                      <TableHead className="text-right">Hành động</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map((session) => {
                      const statusBadge = getStatusBadge(session.status);
                      return (
                        <TableRow key={session.id}>
                          <TableCell className="font-medium">{session.className}</TableCell>
                          <TableCell>
                            <code className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-sm">
                              {session.code}
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusBadge.variant} size="sm">
                              {statusBadge.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">{formatDate(session.createdAt)}</TableCell>
                          <TableCell className="text-sm">{formatDate(session.expiresAt)}</TableCell>
                          <TableCell className="text-right">
                            {session.status === "active" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCloseSession(session.id)}
                              >
                                Đóng
                              </Button>
                            )}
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
      </div>
    </AppLayout>
  );
}
