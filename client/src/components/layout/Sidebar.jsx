import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  UserGroupIcon,
  AcademicCapIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  BookOpenIcon,
  DocumentChartBarIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: HomeIcon },
  { path: '/students', label: 'Students', icon: UserGroupIcon },
  { path: '/courses', label: 'Courses', icon: BookOpenIcon },
  { path: '/faculty', label: 'Faculty', icon: AcademicCapIcon },
  { path: '/attendance', label: 'Attendance', icon: ClipboardDocumentListIcon },
  { path: '/marks', label: 'Marks', icon: ChartBarIcon },
  { path: '/reports', label: 'Reports', icon: DocumentChartBarIcon },
];

export default function Sidebar({ open, setOpen }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
          fixed md:relative z-30 flex flex-col
          w-64 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
          transform transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:w-16'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          {open && (
            <span className="text-lg font-bold text-primary-600 truncate">SMS</span>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`
              }
              title={!open ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {open && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {open && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-400 text-center">SMS v1.0.0</p>
          </div>
        )}
      </aside>
    </>
  );
}
