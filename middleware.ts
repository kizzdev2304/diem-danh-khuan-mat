import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = {
  admin: ['/admin/dashboard', '/admin/classes', '/admin/users'],
  instructor: ['/instructor/classes', '/instructor/sessions', '/instructor/profile'],
  user: ['/face-attendance', '/qr-attendance', '/user/attendance', '/user/classes', '/user/profile'],
};

// API routes that require authentication
const protectedApiRoutes = {
  admin: '/api/admin',
  instructor: '/api/instructor',
  user: '/api/user',
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check admin routes
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = request.cookies.get('adminToken')?.value || request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Check instructor routes
  if (pathname.startsWith('/instructor') && !pathname.startsWith('/instructor/login')) {
    const token = request.cookies.get('instructorToken')?.value || request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/instructor/login', request.url));
    }
  }

  // Check user routes (face-attendance, qr-attendance, user/*)
  const userPages = ['/face-attendance', '/qr-attendance', '/user/'];
  if (userPages.some(route => pathname.startsWith(route))) {
    const token = request.cookies.get('userToken')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Check protected API routes
  if (pathname.startsWith('/api/admin') && !pathname.startsWith('/api/admin/login')) {
    const token = request.cookies.get('adminToken')?.value || request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }
  }

  if (pathname.startsWith('/api/instructor') && !pathname.startsWith('/api/instructor/login')) {
    const token = request.cookies.get('instructorToken')?.value || request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }
  }

  if (pathname.startsWith('/api/user') && !pathname.startsWith('/api/user/login') && !pathname.startsWith('/api/user/register')) {
    const token = request.cookies.get('userToken')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Protected pages
    '/admin/:path*',
    '/instructor/:path*',
    '/face-attendance/:path*',
    '/qr-attendance/:path*',
    '/user/:path*',
    // Protected API routes
    '/api/admin/:path*',
    '/api/instructor/:path*',
    '/api/user/:path*',
  ],
};
