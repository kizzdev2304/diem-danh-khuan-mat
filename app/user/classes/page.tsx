"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { formatDate } from "@/lib/utils";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";
import { PageLoader } from "@/components/ui/Loading";

interface Class {
  id: string;
  name: string;
  code: string;
  description?: string;
  instructorId: string;
  instructorName: string;
  studentIds: string[];
  studentCount?: number;
  schedule?: {
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    room?: string;
  };
  createdAt: string;
}

const DAYS = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

export default function UserClasses() {
  const router = useRouter();
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [classCode, setClassCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    const token = Cookies.get("userToken");
    if (!token) {
      router.push("/login");
      return;
    }
    setIsAuthenticated(true);
    fetchClasses();
  }, [router]);

  const fetchClasses = async () => {
    try {
      const response = await fetch("/api/user/classes", {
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

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classCode.trim()) {
      setMessage("Vui lòng nhập mã lớp học");
      setMessageType("error");
      return;
    }

    setJoining(true);
    setMessage("");

    try {
      const response = await fetch("/api/user/classes/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ classCode: classCode.trim() }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(data.message || "Tham gia lớp học thành công!");
        setMessageType("success");
        setClassCode("");
        await fetchClasses();
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage(data.message || "Tham gia lớp học thất bại");
        setMessageType("error");
      }
    } catch (error) {
      setMessage("Lỗi kết nối. Vui lòng thử lại.");
      setMessageType("error");
    } finally {
      setJoining(false);
    }
  };

  // Get today's classes
  const getTodayClasses = () => {
    const today = new Date().getDay();
    return classes.filter((cls) => cls.schedule?.dayOfWeek === today);
  };

  // Get upcoming classes (this week)
  const getUpcomingClasses = () => {
    const today = new Date().getDay();
    return classes.filter((cls) => {
      if (!cls.schedule?.dayOfWeek) return false;
      return cls.schedule.dayOfWeek > today;
    });
  };

  if (!isAuthenticated || loading) {
    return <PageLoader />;
  }

  const todayClasses = getTodayClasses();
  const upcomingClasses = getUpcomingClasses();

  return (
    <AppLayout role="user">
      <div className="space-y-6">
        {/* Page Header */}
        <Header
          title="Lớp học của tôi"
          subtitle={`Quản lý ${classes.length} lớp học bạn đang tham gia`}
        />

        {/* Message Alert */}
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Học hôm nay
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {todayClasses.length}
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
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Sắp tới
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {upcomingClasses.length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Join Class Form */}
        <Card>
          <CardHeader>
            <CardTitle>Tham gia lớp học mới</CardTitle>
            <CardDescription>
              Nhập mã lớp học mà giảng viên đã cung cấp để tham gia
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoinClass} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    label="Mã lớp học"
                    type="text"
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                    placeholder="VD: CS101"
                    disabled={joining}
                    maxLength={20}
                    required
                  />
                </div>
                <div className="sm:mt-[28px]">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={joining || !classCode.trim()}
                    isLoading={joining}
                    className="w-full sm:w-auto"
                  >
                    {joining ? "Đang tham gia..." : "Tham gia"}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Classes List */}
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
                Chưa tham gia lớp học nào
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Nhập mã lớp học ở trên để bắt đầu tham gia
              </p>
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
                          {cls.studentIds?.length || 0} SV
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

                  <div className="space-y-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg mb-4">
                    <div className="flex items-start gap-2">
                      <svg
                        className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      <div className="flex-1">
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Giảng viên
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {cls.instructorName}
                        </p>
                      </div>
                    </div>

                    {cls.schedule?.dayOfWeek !== undefined && (
                      <div className="flex items-start gap-2">
                        <svg
                          className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0"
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
                        <div className="flex-1">
                          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Lịch học
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {DAYS[cls.schedule.dayOfWeek]}
                            {cls.schedule.startTime && cls.schedule.endTime && (
                              <span className="block">
                                {cls.schedule.startTime} - {cls.schedule.endTime}
                              </span>
                            )}
                            {cls.schedule.room && (
                              <span className="block">Phòng {cls.schedule.room}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Tham gia: {formatDate(cls.createdAt)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
