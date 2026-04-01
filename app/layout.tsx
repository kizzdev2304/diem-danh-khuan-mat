import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

export const metadata: Metadata = {
  title: {
    default: 'Hệ thống điểm danh',
    template: '%s | Hệ thống điểm danh',
  },
  description: 'Hệ thống điểm danh bằng khuôn mặt và QR code cho trường học',
  keywords: ['điểm danh', 'nhận diện khuôn mặt', 'QR code', 'quản lý lớp học'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <ErrorBoundary>{children}</ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
