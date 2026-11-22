/**
 * Quick-Link Card Component
 * Small white card with coloured line icon, bold title, and grey one-line subtitle.
 * Links to application views with hover lift and focus ring.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, type LucideIcon } from 'lucide-react';

export interface QuickLinkCardProps {
  to: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconColorClass?: string;
  iconBgClass?: string;
}

export const QuickLinkCard: React.FC<QuickLinkCardProps> = ({
  to,
  title,
  subtitle,
  icon: Icon,
  iconColorClass = 'text-blue-600 dark:text-blue-400',
  iconBgClass = 'bg-blue-50 dark:bg-blue-950/50',
}) => {
  return (
    <Link
      to={to}
      className="group relative flex items-center justify-between gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300 dark:border-slate-800/80 dark:bg-[#111A2E] dark:hover:border-blue-700/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBgClass} ${iconColorClass} transition-transform group-hover:scale-105`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-sm text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400 truncate transition-colors">
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>

      <ChevronRight
        className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-blue-400"
        aria-hidden="true"
      />
    </Link>
  );
};

