import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đăng nhập Admin',
  description: 'Đăng nhập vào trang quản trị hệ thống điểm danh',
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
