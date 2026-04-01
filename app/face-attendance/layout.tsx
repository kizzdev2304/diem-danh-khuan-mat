import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Điểm danh khuôn mặt',
  description: 'Điểm danh bằng nhận diện khuôn mặt',
};

export default function FaceAttendanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
