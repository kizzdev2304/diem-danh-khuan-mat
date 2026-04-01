"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { QRCodeSVG } from "qrcode.react";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";
import { PageLoader } from "@/components/ui/Loading";

export default function AddUser() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    studentId: "",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    const token = Cookies.get("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }
    setIsAuthenticated(true);
    setLoading(false);
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setQrCode(data.qrCode);
        setFormData({ name: "", email: "", password: "", studentId: "" });
      } else {
        setError(data.message || "Lỗi khi thêm người dùng");
      }
    } catch (error) {
      setError("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAnother = () => {
    setSuccess(false);
    setQrCode("");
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
          title="Thêm người dùng mới"
          subtitle="Tạo tài khoản sinh viên và nhận QR code đăng ký khuôn mặt"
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

        {/* Success Card with QR Code */}
        {success && qrCode ? (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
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
                  <CardTitle>Thêm người dùng thành công!</CardTitle>
                  <CardDescription>
                    QR Code để đăng ký khuôn mặt đã được tạo
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
                <QRCodeSVG value={qrCode} size={200} />
                <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-4">
                  Quét mã này để đăng ký khuôn mặt
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Mã QR Code:
                </p>
                <code className="text-xs text-slate-900 dark:text-slate-100 break-all">
                  {qrCode}
                </code>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button
                  variant="primary"
                  onClick={handleAddAnother}
                  className="sm:flex-1"
                >
                  Thêm người dùng khác
                </Button>
                <Link href="/admin/dashboard" className="sm:flex-1">
                  <Button variant="outline" className="w-full">
                    Quay lại Dashboard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Add User Form */
          <Card>
            <CardHeader>
              <CardTitle>Thông tin người dùng</CardTitle>
              <CardDescription>
                Các trường đánh dấu (*) là bắt buộc
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Tên người dùng"
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                    placeholder="Ví dụ: Nguyễn Văn A"
                  />

                  <Input
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    placeholder="example@gmail.com"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Input
                      label="Mật khẩu"
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      required
                      minLength={6}
                      placeholder="Tối thiểu 6 ký tự"
                    />
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Mật khẩu phải có ít nhất 6 ký tự
                    </p>
                  </div>

                  <Input
                    label="Mã sinh viên (tùy chọn)"
                    type="text"
                    value={formData.studentId}
                    onChange={(e) =>
                      setFormData({ ...formData, studentId: e.target.value })
                    }
                    placeholder="Ví dụ: SV001"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    isLoading={submitting}
                    className="sm:flex-1"
                  >
                    {submitting ? "Đang thêm..." : "Thêm người dùng"}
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
        )}
      </div>
    </AppLayout>
  );
}
