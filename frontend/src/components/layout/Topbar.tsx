/**
 * SaaS Topbar Component
 * Header bar featuring:
 * - Search-style trigger for Command Palette (Ctrl+K / Cmd+K)
 * - Prominent "Sample data" indicator badge
 * - Dark/light mode theme toggle
 * NOTE: Page titles are placed exclusively in page headers (not in the top bar) per design rules.
 */

import React, { useEffect } from 'react';
import { Menu, Search, Sun, Moon } from 'lucide-react';
import { SampleDataBadge } from '../common/SampleDataBadge';
import { useTheme } from '../../context/ThemeContext';

interface TopbarProps {
  onMenuToggle: () => void;
  onOpenCommandPalette: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onMenuToggle, onOpenCommandPalette }) => {
  const { theme, toggleTheme } = useTheme();

  // Listen globally for Ctrl+K or Cmd+K to open Command Palette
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

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md transition-colors duration-200 dark:border-slate-800/80 dark:bg-[#111A2E]/90 sm:px-6">
      {/* Left: Mobile hamburger & Command Palette search button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-blue-600 md:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Toggle navigation drawer"
          aria-controls="main-sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search-style button opening Command Palette */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="group flex h-9 w-48 sm:w-64 items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 text-xs text-slate-500 transition-all hover:border-slate-300 hover:bg-slate-100/70 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-900"
          aria-label="Open command palette (Press Ctrl+K)"
        >
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300" aria-hidden="true" />
            <span className="truncate">Search or jump to...</span>
          </div>
          <kbd className="font-mono hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Sample data indicator & theme toggle */}
      <div className="flex items-center gap-3">
        <SampleDataBadge />

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200/90 p-2 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-blue-600 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
};
