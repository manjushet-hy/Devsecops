/**
 * Navigation Item Component
 * Renders an accessible navigation link within the SOC sidebar.
 * Applies visual highlight (maroon #7A1F2B) and aria-current when active.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';

interface NavItemProps {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  onClick?: () => void;
}

export const NavItem: React.FC<NavItemProps> = ({ to, label, icon, badge, onClick }) => {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F2B] ${
          isActive
            ? 'bg-[#7A1F2B] text-white shadow-xs'
            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <div className="flex items-center gap-3">
            <span
              className={`shrink-0 transition-colors ${
                isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
              }`}
              aria-hidden="true"
            >
              {icon}
            </span>
            <span className="truncate">{label}</span>
          </div>
          {badge !== undefined && (
            <span
              className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-200'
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
