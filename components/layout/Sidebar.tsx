'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { cn } from '@/lib/utils';
import { NAVIGATION_CONFIG, UserRole } from '@/lib/constants';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export interface SidebarProps {
  role: UserRole;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ role, className }) => {
  const pathname = usePathname();
  const router = useRouter();

  const navigationItems = NAVIGATION_CONFIG[role];

  const handleLogout = () => {
    // Remove all possible auth tokens
    Cookies.remove('token');
    Cookies.remove('userToken');
    Cookies.remove('adminToken');
    Cookies.remove('instructorToken');

    // Redirect based on role
    if (role === 'admin') {
      router.push('/admin/login');
    } else if (role === 'instructor') {
      router.push('/instructor/login');
    } else {
      router.push('/login');
    }
  };

  const isActive = (href: string) => {
    // Remove query params for comparison
    const pathWithoutQuery = pathname.split('?')[0];
    const hrefWithoutQuery = href.split('?')[0];
    return pathWithoutQuery === hrefWithoutQuery;
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen w-[280px] flex flex-col',
        'bg-primary-900 dark:bg-slate-950',
        'transition-transform duration-300',
        className
      )}
    >
      {/* Logo & Title */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-primary-800 dark:border-slate-800">
        <div className="text-3xl">📚</div>
        <div>
          <h1 className="text-white font-bold text-lg">Điểm Danh</h1>
          <p className="text-primary-300 dark:text-slate-400 text-xs capitalize">
            {role === 'user' ? 'Sinh viên' : role === 'instructor' ? 'Giảng viên' : 'Quản trị'}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navigationItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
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
  );
};

Sidebar.displayName = 'Sidebar';

export { Sidebar };
