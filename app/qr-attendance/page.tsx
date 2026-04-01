'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { Html5Qrcode } from 'html5-qrcode';
import { getCameraErrorMessage } from '@/lib/browser-compat';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Input } from '@/components/ui/Input';

export default function QRAttendance() {
  const router = useRouter();
  const scannerRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [attendanceCode, setAttendanceCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);

  // Role detection
  const [userRole, setUserRole] = useState<'user' | 'instructor' | 'admin'>('user');

  useEffect(() => {
    const token = Cookies.get('userToken');
    if (!token) {
      router.push('/login');
      return;
    }
    setIsAuthenticated(true);
    fetchUserData();
  }, [router]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user/profile', {
        credentials: 'include',
      });
      const data = await response.json();

      if (data.success && data.user) {
        setUserRole(data.user.role || 'user');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const startScanning = async () => {
    if (!scannerRef.current) return;

    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          // Stop scanning after successful scan
          await html5QrCode.stop();
          setIsScanning(false);
          html5QrCodeRef.current = null;

          // Send QR code to API
          await handleCheckIn(decodedText, null);
        },
        (errorMessage) => {
          // Ignore scanning errors
        }
      );

      setIsScanning(true);
    } catch (error: any) {
      console.error('Error starting scanner:', error);
      setMessage(getCameraErrorMessage(error));
    }
  };

  const stopScanning = async () => {
    if (html5QrCodeRef.current) {
      await html5QrCodeRef.current.stop();
      html5QrCodeRef.current = null;
      setIsScanning(false);
    }
  };

  const handleCheckIn = async (qrCode: string | null, code: string | null) => {
    setSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/attendance/check-in', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ qrCode, code }),
      });

      const data = await response.json();
      if (data.success) {
        setMessage(`Điểm danh thành công! Chào mừng ${data.message.split('!')[1] || ''}`);
        if (code) {
          setAttendanceCode('');
        }
        setTimeout(() => setMessage(''), 5000);
      } else {
        setMessage(data.message || 'Điểm danh thất bại.');
      }
    } catch (error) {
      setMessage('Lỗi kết nối. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (attendanceCode.length === 5) {
      handleCheckIn(null, attendanceCode);
    } else {
      setMessage('Mã điểm danh phải có 5 chữ số');
    }
  };

  if (!isAuthenticated || !userRole) {
    return (
      <AppLayout role="user">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Đang tải...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout role={userRole}>
      <div className="space-y-6">
        <Header
          title="Điểm danh bằng QR code"
          subtitle="Quét mã QR hoặc nhập mã số để điểm danh"
        />

        {message && (
          <Alert
            type={message.includes('thành công') ? 'success' : 'error'}
            message={message}
            dismissible
            onClose={() => setMessage('')}
          />
        )}

        {/* QR Scanner Card */}
        <Card>
          <CardHeader>
            <CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-2xl">📱</span>
                Quét QR code
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div
                id="qr-reader"
                ref={scannerRef}
                className="w-full max-w-[500px] mx-auto rounded-lg overflow-hidden"
              />

              <div className="flex justify-center gap-3">
                {!isScanning ? (
                  <Button
                    onClick={startScanning}
                    variant="primary"
                    size="lg"
                    leftIcon={<span className="text-xl">📷</span>}
                  >
                    Bắt đầu quét QR code
                  </Button>
                ) : (
                  <Button
                    onClick={stopScanning}
                    variant="secondary"
                    size="lg"
                  >
                    Dừng quét
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Manual Code Input Card */}
        <Card>
          <CardHeader>
            <CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔢</span>
                Hoặc nhập mã 5 số
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCodeSubmit} className="max-w-md mx-auto space-y-4">
              <Input
                type="text"
                value={attendanceCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 5);
                  setAttendanceCode(value);
                }}
                placeholder="Nhập mã 5 số"
                className="text-2xl text-center tracking-[0.5em] font-bold"
                maxLength={5}
                disabled={submitting}
              />

              <Button
                type="submit"
                disabled={submitting || attendanceCode.length !== 5}
                variant="success"
                size="lg"
                fullWidth
                isLoading={submitting}
              >
                {submitting ? 'Đang điểm danh...' : 'Điểm danh'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

