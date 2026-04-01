import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Quản trị',
  description: 'Trang quản trị hệ thống điểm danh - Quản lý người dùng, lớp học và lịch sử điểm danh',
};

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
