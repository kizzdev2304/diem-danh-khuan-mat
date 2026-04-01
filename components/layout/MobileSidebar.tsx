'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { cn } from '@/lib/utils';
import { NAVIGATION_CONFIG, UserRole } from '@/lib/constants';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export interface MobileSidebarProps {
  role: UserRole;
  isOpen: boolean;
  onClose: () => void;
}

const MobileSidebar: React.FC<MobileSidebarProps> = ({
  role,
  isOpen,
  onClose,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const navigationItems = NAVIGATION_CONFIG[role];

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleLogout = () => {
    Cookies.remove('token');
    Cookies.remove('userToken');
    Cookies.remove('adminToken');
    Cookies.remove('instructorToken');

    if (role === 'admin') {
      router.push('/admin/login');
    } else if (role === 'instructor') {
      router.push('/instructor/login');
    } else {
      router.push('/login');
    }
  };

  const isActive = (href: string) => {
    const pathWithoutQuery = pathname.split('?')[0];
    const hrefWithoutQuery = href.split('?')[0];
    return pathWithoutQuery === hrefWithoutQuery;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm animate-fade-in md:hidden"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen w-[280px] flex flex-col',
          'bg-primary-900 dark:bg-slate-950',
          'transform transition-transform duration-300 ease-out',
          'md:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header with Close Button */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-primary-800 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="text-3xl">📚</div>
            <div>
              <h1 className="text-white font-bold text-lg">Điểm Danh</h1>
              <p className="text-primary-300 dark:text-slate-400 text-xs capitalize">
                {role === 'user'
                  ? 'Sinh viên'
                  : role === 'instructor'
                  ? 'Giảng viên'
                  : 'Quản trị'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-primary-800 dark:hover:bg-slate-800 text-primary-200 hover:text-white transition-colors"
            aria-label="Close menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navigationItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all',
                  active
                    ? 'bg-primary-600 dark:bg-primary-700 text-white shadow-lg'
                    : 'text-primary-100 dark:text-slate-300 hover:bg-primary-800 dark:hover:bg-slate-800'
                )}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="border-t border-primary-800 dark:border-slate-800 p-4 space-y-3">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-primary-200 dark:text-slate-400">
              Giao diện
            </span>
            <ThemeToggle />
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={cn(
              'w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg',
              'bg-red-600 hover:bg-red-700 text-white font-medium text-sm',
              'transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2'
            )}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Đăng xuất
          </button>
        </div>
      </aside>
    </>
  );
};

MobileSidebar.displayName = 'MobileSidebar';

export { MobileSidebar };
