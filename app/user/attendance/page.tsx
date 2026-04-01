"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { formatDate } from "@/lib/utils";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import StatsCard from "@/components/dashboard/StatsCard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Loading";

interface Attendance {
  id: string;
  userId: string;
  userName: string;
  classId?: string;
  className?: string;
  method: "face" | "qr" | "code";
  timestamp: string;
  date: string;
}

export default function UserAttendanceHistory() {
  const router = useRouter();
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = Cookies.get("userToken");
    if (!token) {
      router.push("/login");
      return;
    }
    setIsAuthenticated(true);
    fetchAttendance();
  }, [router]);

  const fetchAttendance = async () => {
    try {
      const response = await fetch("/api/user/attendance");
      const data = await response.json();

      if (data.success) {
        setAttendance(data.attendance);
      } else {
        console.error("Error fetching attendance:", data.message);
      }
    } catch (error) {
      console.error("Error fetching attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || loading) {
    return <PageLoader />;
  }

  // Statistics calculations
  const totalAttendance = attendance.length;
  const todayAttendance = attendance.filter(
    (record) => record.date === new Date().toISOString().split("T")[0]
  ).length;
  const thisMonthAttendance = attendance.filter((record) => {
    const recordDate = new Date(record.date);
    const now = new Date();
    return (
      recordDate.getMonth() === now.getMonth() &&
      recordDate.getFullYear() === now.getFullYear()
    );
  }).length;

  // Get method badge variant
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

  return (
    <AppLayout role="user">
      <div className="space-y-6">
        {/* Page Header */}
        <Header
          title="Lịch sử điểm danh"
          subtitle="Xem lại toàn bộ lịch sử điểm danh của bạn"
        />

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <StatsCard
            title="Tổng số lần điểm danh"
            value={totalAttendance}
            icon={
              <svg
                className="w-full h-full"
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
            }
            color="primary"
          />
          <StatsCard
            title="Điểm danh hôm nay"
            value={todayAttendance}
            icon={
              <svg
                className="w-full h-full"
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
            }
            color="success"
          />
          <StatsCard
            title="Điểm danh tháng này"
            value={thisMonthAttendance}
            icon={
              <svg
                className="w-full h-full"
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
            }
            color="info"
          />
        </div>

        {/* Attendance History Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lịch sử điểm danh</CardTitle>
          </CardHeader>
          <CardContent>
            {attendance.length === 0 ? (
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
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">
                  Chưa có lịch sử điểm danh
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Bắt đầu điểm danh để xem lịch sử tại đây
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">STT</TableHead>
                      <TableHead>Lớp học</TableHead>
                      <TableHead>Phương thức</TableHead>
                      <TableHead>Ngày</TableHead>
                      <TableHead>Thời gian</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendance.map((record, index) => {
                      const methodBadge = getMethodBadge(record.method);
                      return (
                        <TableRow key={record.id}>
                          <TableCell className="font-medium">
                            {index + 1}
                          </TableCell>
                          <TableCell>
                            {record.className || (
                              <span className="text-slate-500 dark:text-slate-400 italic">
                                Không có
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={methodBadge.variant} size="md">
                              {methodBadge.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-slate-700 dark:text-slate-300">
                            {record.date}
                          </TableCell>
                          <TableCell className="text-slate-700 dark:text-slate-300">
                            {formatDate(record.timestamp)}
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
