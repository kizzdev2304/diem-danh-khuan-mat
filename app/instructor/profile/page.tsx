"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import { Badge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Loading";
import { Alert } from "@/components/ui/Alert";

interface InstructorProfile {
  id: string;
  name: string;
  email: string;
  status: string;
  role: string;
  createdAt: string;
}

export default function InstructorProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<InstructorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const instructorToken = Cookies.get("instructorToken");
    const adminToken = Cookies.get("adminToken");

    if (!instructorToken && !adminToken) {
      router.push("/instructor/login");
      return;
    }
    setIsAuthenticated(true);
    fetchProfile();
  }, [router]);

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/user/profile", {
        credentials: "include",
      });
      const data = await response.json();

      if (data.success) {
        setProfile(data.user);
      } else {
        console.error("Error fetching profile:", data.message);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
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

  if (!isAuthenticated || loading) {
    return <PageLoader />;
  }

  if (!profile) {
    return (
      <AppLayout role="instructor">
        <Alert type="error" message="Không thể tải thông tin hồ sơ" />
      </AppLayout>
    );
  }

  const statusBadge = getStatusBadge(profile.status);

  return (
    <AppLayout role="instructor">
      <div className="space-y-6">
        {/* Page Header */}
        <Header
          title="Hồ sơ cá nhân"
          subtitle="Thông tin tài khoản giảng viên"
        />

        {/* Profile Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Thông tin tài khoản</CardTitle>
                <CardDescription>
                  Xem thông tin cá nhân và trạng thái tài khoản
                </CardDescription>
              </div>
              <div className="flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400">
                <svg
                  className="w-10 h-10"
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
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Họ và tên
                </label>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {profile.name}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Email
                </label>
                <div className="text-base text-slate-900 dark:text-slate-100">
                  {profile.email}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Trạng thái
                </label>
                <div>
                  <Badge variant={statusBadge.variant} size="md">
                    {statusBadge.label}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Vai trò
                </label>
                <div>
                  <Badge variant="success" size="md">
                    Giảng viên
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Ngày đăng ký
                </label>
                <div className="text-base text-slate-900 dark:text-slate-100">
                  {formatDate(profile.createdAt)}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  ID tài khoản
                </label>
                <div className="text-base text-slate-600 dark:text-slate-400 font-mono text-sm">
                  {profile.id}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <Card hover>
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
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Vai trò
                </p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Giảng viên
                </p>
              </div>
            </CardContent>
          </Card>

          <Card hover>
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
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Trạng thái
                </p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {statusBadge.label}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card hover>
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
                  Thành viên từ
                </p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {new Date(profile.createdAt).getFullYear()}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Help Card */}
        <Card>
          <CardHeader>
            <CardTitle>Trợ giúp và hướng dẫn</CardTitle>
            <CardDescription>
              Các tính năng dành cho giảng viên
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-primary-600 dark:text-primary-400"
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
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Quản lý điểm danh
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Tạo phiên điểm danh cho lớp học của bạn với QR code hoặc mã số
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-green-600 dark:text-green-400"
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
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Quản lý lớp học
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Xem danh sách lớp học và sinh viên đã được phân công
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
