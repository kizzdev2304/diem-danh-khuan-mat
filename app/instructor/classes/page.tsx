"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { formatDate } from "@/lib/utils";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";
import { PageLoader } from "@/components/ui/Loading";
import { Modal } from "@/components/ui/Modal";

interface Class {
  id: string;
  name: string;
  code: string;
  description?: string;
  instructorId: string;
  instructorName: string;
  studentIds: string[];
  studentCount: number;
  schedule?: {
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    room?: string;
  };
  createdAt: string;
}

const DAYS = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

export default function InstructorClasses() {
  const router = useRouter();
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
  });

  useEffect(() => {
    const instructorToken = Cookies.get("instructorToken");
    const adminToken = Cookies.get("adminToken");

    if (!instructorToken && !adminToken) {
      router.push("/instructor/login");
      return;
    }
    setIsAuthenticated(true);
    fetchClasses();
  }, [router]);

  const fetchClasses = async () => {
    try {
      const response = await fetch("/api/admin/classes", {
        credentials: "include",
      });
      const data = await response.json();

      if (data.success) {
        setClasses(data.classes);
      } else {
        console.error("Error fetching classes:", data.message);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name,
          code: formData.code,
          description: formData.description,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Tạo lớp học thành công!");
        setMessageType("success");
        setFormData({ name: "", code: "", description: "" });
        setShowCreateForm(false);
        fetchClasses();
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage(data.message || "Tạo lớp học thất bại");
        setMessageType("error");
      }
    } catch (error) {
      console.error("Error creating class:", error);
      setMessage("Lỗi khi tạo lớp học");
      setMessageType("error");
    } finally {
      setCreating(false);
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
          title="Quản lý lớp học"
          subtitle={`Tổng số ${classes.length} lớp học được phân công`}
          actions={
            <Button
              variant="primary"
              onClick={() => setShowCreateForm(true)}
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
              Tạo lớp học mới
            </Button>
          }
        />

        {/* Success/Error Message */}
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
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Tổng lớp học
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {classes.length}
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
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Tổng sinh viên
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {classes.reduce((sum, cls) => sum + cls.studentCount, 0)}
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Có lịch học
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {classes.filter(c => c.schedule?.dayOfWeek !== undefined).length}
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
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Chưa có lịch
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {classes.filter(c => c.schedule?.dayOfWeek === undefined).length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Classes Grid */}
        {classes.length === 0 ? (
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
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">
                Chưa có lớp học nào
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Bắt đầu bằng cách tạo lớp học đầu tiên của bạn
              </p>
              <Button
                variant="primary"
                onClick={() => setShowCreateForm(true)}
              >
                Tạo lớp học mới
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <Card key={cls.id} hover>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="line-clamp-1">{cls.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="primary" size="sm">
                          {cls.code}
                        </Badge>
                        <Badge variant="default" size="sm">
                          {cls.studentCount} SV
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {cls.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                      {cls.description}
                    </p>
                  )}

                  {/* Schedule Info */}
                  {cls.schedule?.dayOfWeek !== undefined ? (
                    <div className="space-y-2 mb-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div className="flex items-center gap-2 text-sm">
                        <svg
                          className="w-4 h-4 text-slate-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <span className="text-slate-700 dark:text-slate-300">
                          {DAYS[cls.schedule.dayOfWeek]}
                        </span>
                      </div>
                      {cls.schedule.startTime && cls.schedule.endTime && (
                        <div className="flex items-center gap-2 text-sm">
                          <svg
                            className="w-4 h-4 text-slate-500"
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
                          <span className="text-slate-700 dark:text-slate-300">
                            {cls.schedule.startTime} - {cls.schedule.endTime}
                          </span>
                        </div>
                      )}
                      {cls.schedule.room && (
                        <div className="flex items-center gap-2 text-sm">
                          <svg
                            className="w-4 h-4 text-slate-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                          <span className="text-slate-700 dark:text-slate-300">
                            {cls.schedule.room}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <p className="text-sm text-amber-700 dark:text-amber-300">
                        Chưa có lịch học
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(cls.createdAt)}
                    </span>
                    <Link href={`/instructor/classes/${cls.id}`}>
                      <Button variant="ghost" size="sm">
                        Xem chi tiết
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create Class Modal */}
        {showCreateForm && (
          <Modal
            isOpen={showCreateForm}
            onClose={() => {
              setShowCreateForm(false);
              setFormData({ name: "", code: "", description: "" });
              setMessage("");
            }}
            title="Tạo lớp học mới"
            size="md"
          >
            <form onSubmit={handleCreateClass} className="space-y-4">
              <Input
                label="Tên lớp học"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Ví dụ: Lập trình Web"
                required
              />

              <Input
                label="Mã lớp học"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                placeholder="Ví dụ: CS101"
                required
              />

              <Input
                label="Mô tả (tùy chọn)"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Mô tả ngắn về lớp học"
              />

              <div className="flex items-center justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false);
                    setFormData({ name: "", code: "", description: "" });
                  }}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={creating}
                  disabled={creating}
                >
                  {creating ? "Đang tạo..." : "Tạo lớp học"}
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </AppLayout>
  );
}
