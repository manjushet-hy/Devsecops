/**
 * Navigation Item Component
 * Renders an accessible navigation link within the white-and-blue SaaS sidebar.
 * Displays blue tint and indicator bar when active, and gracefully collapses to an icon rail.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';

interface NavItemProps {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  isCollapsed?: boolean;
  onClick?: () => void;
}

export const NavItem: React.FC<NavItemProps> = ({
  to,
  label,
  icon,
  badge,
  isCollapsed = false,
  onClick,
}) => {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      title={isCollapsed ? label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          isCollapsed ? 'justify-center px-2 py-3' : 'justify-between px-3 py-2.5 text-xs'
        } ${
          isActive
            ? 'bg-blue-50/90 font-semibold text-blue-700 shadow-xs dark:bg-blue-950/40 dark:text-blue-300'
            : 'font-medium text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Active Left Indicator Bar */}
          {isActive && (
            <span
              className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-full bg-blue-600 dark:bg-blue-500"
              aria-hidden="true"
            />
          )}

          <div className="flex items-center gap-3">
            <span
              className={`shrink-0 transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300'
              }`}
              aria-hidden="true"
            >
              {icon}
            </span>
            {!isCollapsed && <span className="truncate">{label}</span>}
          </div>

          {!isCollapsed && badge !== undefined && (
            <span
              className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isActive
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200'
                  : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
};
