/**
 * Standard Page Header Component
 * Implements the canonical page template from DESIGN_BRIEF_v2.md:
 * - Breadcrumb: Home icon > section > page
 * - Bold H1 page title
 * - One-line plain-English description
 * - Action buttons slot
 * - Dynamically synchronizes document.title to "{title} · GateRail"
 */

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  section?: string;
  description: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  section = 'Dashboard',
  description,
  actions,
  className = '',
}) => {
  // Synchronize browser tab title dynamically
  useEffect(() => {
    document.title = `${title} · GateRail`;
  }, [title]);

  return (
    <header className={`mb-6 sm:mb-8 ${className}`}>
      {/* Breadcrumb: Home > Section > Page */}
      <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
          aria-label="Home"
        >
          <Home className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Home</span>
        </Link>
        <ChevronRight className="h-3 w-3 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          {section}
        </span>
        <ChevronRight className="h-3 w-3 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
        <span className="font-semibold text-slate-700 dark:text-slate-300" aria-current="page">
          {title}
        </span>
      </nav>

      {/* Main Title & Description */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2.5">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
};
