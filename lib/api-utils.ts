import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, verifyUserToken } from './auth';

/**
 * Extract user token from request cookies
 */
export function getUserTokenFromRequest(request: NextRequest): string | null {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return null;
  
  const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split('=');
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);
  
  return cookies.userToken || null;
}

/**
 * Extract admin/instructor token from request cookies
 * Returns the token and its type (admin or instructor)
 */
export function getAdminTokenFromRequest(request: NextRequest): { token: string | null; type: "admin" | "instructor" | null } {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return { token: null, type: null };
  
  const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split('=');
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);
  
  if (cookies.adminToken) return { token: cookies.adminToken, type: "admin" };
  if (cookies.instructorToken) return { token: cookies.instructorToken, type: "instructor" };
  if (cookies.token) return { token: cookies.token, type: "admin" };
  
  return { token: null, type: null };
}

/**
 * Verify user authentication and return decoded token
 * Returns a 401 NextResponse if authentication fails, or the decoded token
 */
export function authenticateUser(request: NextRequest): 
  { success: false; response: NextResponse } | 
  { success: true; decoded: { userId: string; email: string; type: string } } {
  const token = getUserTokenFromRequest(request);
  if (!token) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, message: 'Vui lòng đăng nhập để thực hiện thao tác này' },
        { status: 401 }
      ),
    };
  }

  const decoded = verifyUserToken(token);
  if (!decoded) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, message: 'Token không hợp lệ. Vui lòng đăng nhập lại' },
        { status: 401 }
      ),
    };
  }

  return { success: true, decoded };
}

/**
 * Verify admin/instructor authentication
 */
export function authenticateAdmin(request: NextRequest):
  { success: false; response: NextResponse } |
  { success: true; decoded: { username: string }; type: "admin" | "instructor" } {
  const { token, type } = getAdminTokenFromRequest(request);
  if (!token || !type) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, message: 'Vui lòng đăng nhập' },
        { status: 401 }
      ),
    };
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, message: 'Token không hợp lệ' },
        { status: 401 }
      ),
    };
  }

  return { success: true, decoded, type };
}

/**
 * Simple in-memory rate limiter
 * Returns true if the request should be rate limited
 */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function isRateLimited(
  key: string,
  maxRequests: number = 10,
  windowMs: number = 60000 // 1 minute
): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return false;
  }

  entry.count++;
  if (entry.count > maxRequests) {
    return true;
  }

  return false;
}

/**
 * Get client IP from request for rate limiting
 */
export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}
