/**
 * GateRail Brand Logo Component
 * Renders an original shield-gate SVG mark and brand typography.
 * Product Name: GateRail
 * Subtitle: DevSecOps Policy-as-Code
 */

import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  collapsed?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ collapsed = false, className = '' }) => {
  return (
    <Link
      to="/"
      className={`group flex items-center gap-3 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg p-1 ${className}`}
      aria-label="GateRail Home"
    >
      {/* Original Shield-Gate SVG Mark */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-md shadow-blue-500/20 ring-1 ring-white/20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-6 w-6 text-white transition-transform group-hover:scale-105"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Shield contour */}
          <path
            d="M12 3L4 6.5V12C4 16.5 7.5 20.6 12 21.8C16.5 20.6 20 16.5 20 12V6.5L12 3Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Internal Gate-Rail lattice */}
          <path
            d="M12 7.5V17.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.5 10.5H15.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.5 14.5H15.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Center Checkpoint Node */}
          <circle cx="12" cy="12.5" r="1.5" fill="#60A5FA" />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold tracking-tight text-slate-900 dark:text-white text-lg leading-none">
              Gate<span className="text-blue-600 dark:text-blue-400">Rail</span>
            </span>
            <span className="rounded bg-blue-100 dark:bg-blue-900/40 px-1 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300 leading-none">
              v1.0
            </span>
          </div>
          <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate leading-none">
            DevSecOps Policy-as-Code
          </span>
        </div>
      )}
    </Link>
  );
};

