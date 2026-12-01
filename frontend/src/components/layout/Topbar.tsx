/**
 * GateRail Topbar Component
 * Commercial admin header bar matching DESIGN_BRIEF_v2.md and reference screenshots:
 * - Sidebar collapse toggle button
 * - Wide search field with "Ctrl K" key hint opening Command Palette
 * - Fullscreen toggle button
 * - Theme toggle (dark/light mode)
 * - Notification bell with red dot and dropdown showing recent failed gate runs
 * - User profile chip (initials avatar "PT", "Project Team", role "Admin", chevron)
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  Search,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { SampleDataBadge } from '../common/SampleDataBadge';
import { MOCK_RUNS as PIPELINE_RUNS } from '../../services/mockData';

interface TopbarProps {
  onMenuToggle: () => void;
  onOpenCommandPalette: () => void;
  onToggleSidebarCollapse?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onMenuToggle,
  onOpenCommandPalette,
  onToggleSidebarCollapse,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenCommandPalette();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenCommandPalette]);

  // Toggle Fullscreen
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  // Recent failed runs from mock data for notification bell
  const failedRuns = PIPELINE_RUNS.filter((r) => r.status === 'Failed');

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full max-w-full items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md transition-colors duration-200 dark:border-slate-800/80 dark:bg-[#111A2E]/95 sm:px-6">
      {/* Left: Hamburger & Wide Search */}
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop Sidebar Collapse Toggle */}
        {onToggleSidebarCollapse && (
          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            className="hidden lg:flex rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Toggle sidebar width"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {/* Wide Search Bar triggering Command Palette */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="group flex h-10 w-52 sm:w-80 md:w-96 items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/90 px-3.5 text-xs text-slate-600 transition-all hover:border-blue-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-900"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Search className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400 transition-colors" aria-hidden="true" />
            <span className="truncate">Search commands, pages, findings...</span>
          </div>
          <kbd className="font-mono hidden rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 shadow-xs">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Actions, Notifications, and User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Sample Data Pill */}
        <div className="hidden sm:block">
          <SampleDataBadge />
        </div>

        {/* Fullscreen Toggle */}
        <button
          type="button"
          onClick={handleToggleFullscreen}
          className="hidden sm:flex rounded-xl border border-slate-200/90 p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200/90 p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
          )}
        </button>

        {/* Notification Bell with Dot */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative rounded-xl border border-slate-200/90 p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="View security notifications"
            aria-expanded={notificationsOpen}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {failedRuns.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900 z-50">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                  Pipeline Gate Alerts ({failedRuns.length})
                </span>
                <span className="text-[10px] text-slate-400">Fail-Secure Events</span>
              </div>
              <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                {failedRuns.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60 transition-colors hover:bg-slate-100/80"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                        <span>Run {r.id}</span>
                        <span className="text-[10px] text-rose-600 dark:text-rose-400 font-mono">
                          Blocked
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                        {r.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Chip */}
        <div className="relative pl-1 border-l border-slate-200 dark:border-slate-800" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-blue-600"
            aria-expanded={userMenuOpen}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-xs font-bold text-white shadow-xs" aria-hidden="true">
              PT
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-none">
                Project Team
              </div>
              <div className="text-[10px] font-medium text-slate-600 dark:text-slate-400 leading-none mt-1">
                Admin
              </div>
            </div>
            <span className="sr-only">Open user profile menu</span>
            <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          </button>

          {/* User Menu Dropdown */}
          {userMenuOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900 z-50 text-xs">
              <div className="border-b border-slate-100 pb-2 dark:border-slate-800">
                <p className="font-semibold text-slate-900 dark:text-white">Project Team</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">admin@devsecops.aws</p>
              </div>
              <div className="mt-2 space-y-1">
                <div className="px-2 py-1 text-slate-600 dark:text-slate-300">
                  Role: <span className="font-semibold">Security Engineer</span>
                </div>
                <div className="px-2 py-1 text-slate-600 dark:text-slate-300">
                  Cluster: <span className="font-mono text-blue-600 dark:text-blue-400">eks-staging</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
