/**
 * Placeholder Empty State Component
 * Renders designed empty states with bespoke inline SVG illustrations and milestone guidance
 * for views slated for activation in subsequent milestones (M3 - M7).
 */

import React from 'react';
import { Card } from './Card';

interface PlaceholderEmptyStateProps {
  title: string;
  milestone: string;
  description: string;
  illustrationType?: 'runs' | 'findings' | 'stages' | 'checklist' | 'policy' | 'evidence';
}

export const PlaceholderEmptyState: React.FC<PlaceholderEmptyStateProps> = ({
  title,
  milestone,
  description,
  illustrationType = 'runs',
}) => {
  const renderIllustration = () => {
    switch (illustrationType) {
      case 'runs':
        return (
          <svg className="h-16 w-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="28" className="stroke-blue-200 dark:stroke-blue-900/40" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="20" cy="32" r="5" className="fill-blue-500" />
            <line x1="25" y1="32" x2="39" y2="32" className="stroke-blue-400 dark:stroke-blue-500" strokeWidth="2" />
            <circle cx="44" cy="32" r="5" className="fill-blue-600" />
            <path d="M44 27V21M44 21L49 24M44 21L39 24" className="stroke-blue-500" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'findings':
        return (
          <svg className="h-16 w-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <rect x="16" y="14" width="32" height="40" rx="4" className="stroke-blue-200 dark:stroke-blue-900/60 fill-blue-50/50 dark:fill-blue-950/20" strokeWidth="2" />
            <path d="M24 24H40M24 32H36M24 40H32" className="stroke-blue-400 dark:stroke-blue-500" strokeWidth="2" strokeLinecap="round" />
            <circle cx="42" cy="42" r="10" className="fill-white dark:fill-slate-900 stroke-blue-600" strokeWidth="2" />
            <path d="M49 49L54 54" className="stroke-blue-600" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'stages':
        return (
          <svg className="h-16 w-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <rect x="12" y="20" width="10" height="24" rx="2" className="fill-blue-200 dark:fill-blue-900/50" />
            <rect x="27" y="14" width="10" height="30" rx="2" className="fill-blue-400 dark:fill-blue-700/60" />
            <rect x="42" y="26" width="10" height="18" rx="2" className="fill-blue-600 dark:fill-blue-500" />
            <line x1="8" y1="48" x2="56" y2="48" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'checklist':
        return (
          <svg className="h-16 w-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <rect x="14" y="12" width="36" height="40" rx="6" className="stroke-blue-200 dark:stroke-blue-900/50 fill-white dark:fill-slate-900" strokeWidth="2" />
            <circle cx="24" cy="24" r="4" className="fill-blue-600" />
            <line x1="32" y1="24" x2="42" y2="24" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2" strokeLinecap="round" />
            <circle cx="24" cy="34" r="4" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            <line x1="32" y1="34" x2="42" y2="34" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'policy':
        return (
          <svg className="h-16 w-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M32 12L48 18V32C48 42 32 50 32 50C32 50 16 42 16 32V18L32 12Z" className="stroke-blue-400 dark:stroke-blue-600 fill-blue-50/40 dark:fill-blue-950/20" strokeWidth="2" />
            <path d="M26 32L30 36L38 28" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'evidence':
      default:
        return (
          <svg className="h-16 w-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <rect x="16" y="14" width="32" height="38" rx="4" className="stroke-blue-300 dark:stroke-blue-800 fill-white dark:fill-slate-900" strokeWidth="2" />
            <circle cx="32" cy="46" r="6" className="fill-blue-600" />
            <path d="M24 24H40M24 30H36" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return (
    <Card className="flex flex-col items-center justify-center p-12 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50/60 dark:bg-blue-950/30">
        {renderIllustration()}
      </div>

      <div className="mt-5 inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
        {milestone}
      </div>

      <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </Card>
  );
};

