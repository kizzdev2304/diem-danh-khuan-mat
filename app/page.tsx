'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('userToken');
    if (token) {
      // Nếu đã đăng nhập, chuyển đến trang điểm danh
      router.push('/face-attendance');
    } else {
      // Nếu chưa đăng nhập, chuyển đến trang đăng nhập
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '60px 20px', color: 'white' }}>
        <p>Đang chuyển hướng...</p>
      </div>
    </div>
  );
}

