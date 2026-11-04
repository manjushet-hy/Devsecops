/**
 * Card Container Component
 * Foundation container for the SaaS dashboard card layout.
 * Features 16px radius, subtle layered shadows, hover elevation, and clean border contrast.
 */

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, subtitle, action }) => {
  return (
    <section
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft transition-all duration-200 hover:shadow-card-hover dark:border-slate-800/80 dark:bg-[#111A2E] ${className}`}
    >
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800/60">
          <div>
            {title && (
              <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div>{children}</div>
    </section>
  );
};
