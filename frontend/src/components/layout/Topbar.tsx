/**
 * Topbar Component
 * Header bar providing route context, active pipeline indicator, "Sample data" badge,
 * and dark/light mode toggle.
 */

import React from 'react';
import { Menu, Sun, Moon } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { SampleDataBadge } from '../common/SampleDataBadge';
import { useTheme } from '../../context/ThemeContext';

interface TopbarProps {
  onMenuToggle: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  // Map route paths to human-friendly page titles for screen readers and header
  const getPageTitle = (path: string): string => {
    switch (path) {
      case '/':
        return 'Security Operations Overview';
      case '/runs':
        return 'Pipeline Runs & Gate Audits';
      case '/findings':
        return 'Vulnerability & Compliance Findings';
      case '/stages':
        return 'Pipeline Stage Analysis';
      case '/checklist':
        return 'Remediation Fix Checklist';
      case '/runtime-policy':
        return 'Kyverno Runtime Admission Simulator';
      case '/evidence':
        return 'Security Evidence & Compliance Artifacts';
      default:
        return 'Security Operations Center';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xs transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
      {/* Left: Mobile hamburger & breadcrumb / title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
          aria-label="Toggle navigation menu"
          aria-controls="main-sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-base">
            {getPageTitle(location.pathname)}
          </h1>
          <div className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">
            AWS DevSecOps Pipeline • Policy-as-Code
          </div>
        </div>
      </div>

      {/* Right: Sample data indicator & theme toggle */}
      <div className="flex items-center gap-3">
        <SampleDataBadge />

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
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
