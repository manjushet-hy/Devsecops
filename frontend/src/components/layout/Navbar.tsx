/**
 * Mission Control Floating Top Navigation Component
 * Features:
 * - Brand logo with blue-indigo gradient icon
 * - Centered floating pill menu (Overview, Runs, Findings, Stages, Checklist, Policy, Evidence)
 * - Quick search trigger for Command Palette (Ctrl+K / Cmd+K)
 * - "Sample data" pill badge
 * - Theme toggle (Light / Dark mode)
 */

import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Search, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface NavbarProps {
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCommandPalette }) => {
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { to: '/', label: 'Overview' },
    { to: '/runs', label: 'Runs' },
    { to: '/findings', label: 'Findings' },
    { to: '/stages', label: 'Stages' },
    { to: '/checklist', label: 'Checklist' },
    { to: '/runtime-policy', label: 'Policy' },
    { to: '/evidence', label: 'Evidence' },
  ];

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

  return (
    <header className="sticky top-0 z-30 pt-3 pb-2 backdrop-blur-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 px-2 sm:px-0">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          <i
            className="flex h-7 w-7 items-center justify-center rounded-lg shadow-sm"
            style={{
              background: 'linear-gradient(135deg, var(--br), var(--br2))',
              boxShadow: '0 4px 14px var(--g1)',
            }}
            aria-hidden="true"
          >
            <span className="block h-2 w-2 rounded-full bg-white/90" />
          </i>
          <span className="text-sm font-bold tracking-tight sm:text-base">
            Pipeline Mission Control
          </span>
        </div>

        {/* Center Floating Pill Menu */}
        <nav
          aria-label="Primary sections"
          className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[var(--bd)] bg-[var(--cd)] p-1 backdrop-blur-md"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'btn-gradient font-semibold text-white shadow-xs'
                    : 'text-[var(--mu)] hover:text-[var(--tx)]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions: Command palette, Sample data pill, Theme toggle */}
        <div className="flex items-center gap-2">
          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-1.5 rounded-full border border-[var(--bd)] bg-[var(--cd)] px-2.5 py-1 text-xs font-medium text-[var(--mu)] backdrop-blur-md transition-colors hover:text-[var(--tx)] focus-visible:outline-blue-600"
            aria-label="Search or jump to page (Ctrl+K)"
          >
            <Search className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="font-mono rounded border border-[var(--bd)] bg-white/40 px-1 py-0.2 text-[9px] dark:bg-black/20">
              ⌘K
            </kbd>
          </button>

          {/* Sample Data Pill */}
          <span className="rounded-full border border-[var(--bd)] bg-[var(--cd)] px-2.5 py-1 text-[11px] font-semibold text-[var(--mu)] backdrop-blur-md">
            Sample data
          </span>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-full border border-[var(--bd)] bg-[var(--cd)] p-1.5 text-[var(--mu)] backdrop-blur-md transition-colors hover:text-[var(--tx)] focus-visible:outline-blue-600"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

