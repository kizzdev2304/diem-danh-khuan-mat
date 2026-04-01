"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";
import { PageLoader } from "@/components/ui/Loading";

interface User {
  id: string;
  name: string;
  email: string;
  role?: "user" | "admin" | "instructor";
}

const DAYS = [
  { value: 0, label: "Chủ nhật" },
  { value: 1, label: "Thứ 2" },
  { value: 2, label: "Thứ 3" },
  { value: 3, label: "Thứ 4" },
  { value: 4, label: "Thứ 5" },
  { value: 5, label: "Thứ 6" },
  { value: 6, label: "Thứ 7" },
];

export default function AddClass() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    instructorId: "",
    studentIds: [] as string[],
    schedule: {
      dayOfWeek: 1,
      startTime: "",
      endTime: "",
      room: "",
    },
  });
  const [instructors, setInstructors] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = Cookies.get("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }
    setIsAuthenticated(true);
    fetchUsers();
  }, [router]);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users", {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        const allUsers = data.users;
        setInstructors(
          allUsers.filter(
            (u: User) => u.role === "instructor" || u.role === "admin"
          )
        );
        setStudents(allUsers.filter((u: User) => u.role === "user"));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name,
          code: formData.code,
          description: formData.description,
          instructorId: formData.instructorId,
          studentIds: formData.studentIds,
          schedule: formData.schedule.startTime
            ? formData.schedule
            : undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.push("/admin/dashboard?tab=classes");
      } else {
        setError(data.message || "Tạo lớp học thất bại");
      }
    } catch (error) {
      setError("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStudent = (studentId: string) => {
    setFormData((prev) => ({
      ...prev,
      studentIds: prev.studentIds.includes(studentId)
        ? prev.studentIds.filter((id) => id !== studentId)
        : [...prev.studentIds, studentId],
    }));
  };

  if (!isAuthenticated || loading) {
    return <PageLoader />;
  }

  return (
    <AppLayout role="admin">
      <div className="space-y-6">
        {/* Back Link */}
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium transition-colors"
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
          Quay lại Dashboard
        </Link>

        {/* Page Header */}
        <Header
          title="Tạo lớp học mới"
          subtitle="Điền thông tin để tạo lớp học và phân công giảng viên, sinh viên"
        />

        {/* Error Alert */}
        {error && (
          <Alert
            type="error"
            message={error}
            dismissible
            onClose={() => setError("")}
          />
        )}

        {/* Form Card */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin lớp học</CardTitle>
            <CardDescription>
              Các trường đánh dấu (*) là bắt buộc
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Tên lớp học"
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  placeholder="Ví dụ: Lập trình Web"
                />

                <Input
                  label="Mã lớp học"
                  type="text"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value.toUpperCase() })
                  }
                  required
                  placeholder="VD: CS101"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Mô tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 resize-none"
                  rows={3}
                  placeholder="Mô tả ngắn về lớp học"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Giảng viên <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.instructorId}
                  onChange={(e) =>
                    setFormData({ ...formData, instructorId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  required
                >
                  <option value="">Chọn giảng viên</option>
                  {instructors.map((instructor) => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name} ({instructor.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Schedule Section */}
              <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Lịch học (tùy chọn)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Thứ trong tuần
                    </label>
                    <select
                      value={formData.schedule.dayOfWeek}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          schedule: {
                            ...formData.schedule,
                            dayOfWeek: parseInt(e.target.value),
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      {DAYS.map((day) => (
                        <option key={day.value} value={day.value}>
                          {day.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Input
                    label="Phòng học"
                    type="text"
                    value={formData.schedule.room}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        schedule: {
                          ...formData.schedule,
                          room: e.target.value,
                        },
                      })
                    }
                    placeholder="Ví dụ: A101"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Giờ bắt đầu"
                    type="time"
                    value={formData.schedule.startTime}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        schedule: {
                          ...formData.schedule,
                          startTime: e.target.value,
                        },
                      })
                    }
                  />

                  <Input
                    label="Giờ kết thúc"
                    type="time"
                    value={formData.schedule.endTime}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        schedule: {
                          ...formData.schedule,
                          endTime: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>

              {/* Students Section */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Sinh viên trong lớp ({formData.studentIds.length} đã chọn)
                </label>
                <div className="max-h-64 overflow-y-auto border border-slate-300 dark:border-slate-600 rounded-lg p-4 bg-white dark:bg-slate-800">
                  {students.length === 0 ? (
                    <p className="text-sm text-slate-600 dark:text-slate-400 text-center py-4">
                      Chưa có sinh viên nào trong hệ thống
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {students.map((student) => (
                        <label
                          key={student.id}
                          className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={formData.studentIds.includes(student.id)}
                            onChange={() => toggleStudent(student.id)}
                            className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                          />
                          <span className="text-sm text-slate-900 dark:text-slate-100">
                            {student.name}
                            <span className="text-slate-600 dark:text-slate-400 ml-2">
                              ({student.email})
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  isLoading={submitting}
                  className="sm:flex-1"
                >
                  {submitting ? "Đang tạo..." : "Tạo lớp học"}
                </Button>
                <Link href="/admin/dashboard" className="sm:flex-1">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                  >
                    Hủy
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
