import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Điểm danh QR Code',
  description: 'Điểm danh bằng quét mã QR code hoặc nhập mã số',
};

export default function QRAttendanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
