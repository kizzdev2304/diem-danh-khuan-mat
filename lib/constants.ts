// Navigation configuration for different user roles
export const NAVIGATION_CONFIG = {
  admin: [
    {
      href: '/admin/dashboard',
      label: 'Lịch sử điểm danh',
      icon: '📊',
    },
    {
      href: '/admin/dashboard?tab=pending',
      label: 'Phê duyệt tài khoản',
      icon: '✅',
    },
    {
      href: '/admin/dashboard?tab=classes',
      label: 'Quản lý lớp học',
      icon: '📚',
    },
    {
      href: '/admin/dashboard?tab=users',
      label: 'Quản lý người dùng',
      icon: '👥',
    },
  ],
  instructor: [
    {
      href: '/instructor/sessions',
      label: 'Quản lý điểm danh',
      icon: '📋',
    },
    {
      href: '/instructor/classes',
      label: 'Lớp học',
      icon: '📚',
    },
    {
      href: '/instructor/profile',
      label: 'Hồ sơ cá nhân',
      icon: '👤',
    },
  ],
  user: [
    {
      href: '/face-attendance',
      label: 'Điểm danh khuôn mặt',
      icon: '📷',
    },
    {
      href: '/qr-attendance',
      label: 'Điểm danh QR code',
      icon: '📱',
    },
    {
      href: '/user/attendance',
      label: 'Lịch sử điểm danh',
      icon: '📊',
    },
    {
      href: '/user/classes',
      label: 'Lớp học của tôi',
      icon: '📚',
    },
    {
      href: '/user/profile',
      label: 'Hồ sơ cá nhân',
      icon: '👤',
    },
  ],
} as const;

export type UserRole = keyof typeof NAVIGATION_CONFIG;

// Responsive breakpoints
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

// Layout constants
export const SIDEBAR_WIDTH = 280;
export const MOBILE_BREAKPOINT = BREAKPOINTS.md;

// Color schemes for badges and status
export const STATUS_COLORS = {
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
} as const;

export const ROLE_COLORS = {
  admin: 'primary',
  instructor: 'success',
  user: 'default',
} as const;

export const ATTENDANCE_METHOD_COLORS = {
  face: 'success',
  qr: 'primary',
  code: 'warning',
} as const;
