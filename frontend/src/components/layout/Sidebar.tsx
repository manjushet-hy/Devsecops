/**
 * GateRail Sidebar Navigation Component
 * Commercial admin-template style matching reference screenshots and DESIGN_BRIEF_v2.md:
 * - White in light mode with subtle right border
 * - Logo and product name "GateRail" with original SVG shield mark
 * - Small uppercase tracked section labels (DASHBOARD, ANALYSIS, REPORTS)
 * - Line icons with labels and soft blue active pill
 * - Collapsible to icon rail on desktop (persisted in safeStorage)
 * - Sidebar footer info card: "Sample data" explanation
 */

import React from 'react';
import {
  LayoutDashboard,
  GitBranch,
  ShieldAlert,
  Layers,
  Lock,
  CheckSquare,
  FileCheck2,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Database,
} from 'lucide-react';
import { NavItem } from './NavItem';
import { Logo } from '../common/Logo';

interface SidebarProps {
  isMobileOpen: boolean;
  onMobileClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavSection {
  title: string;
  items: {
    to: string;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen,
  onMobileClose,
  isCollapsed,
  onToggleCollapse,
}) => {
  const sections: NavSection[] = [
    {
      title: 'DASHBOARD',
      items: [
        { to: '/', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
        { to: '/runs', label: 'Pipeline Runs', icon: <GitBranch className="h-4 w-4" />, badge: '#42' },
      ],
    },
    {
      title: 'ANALYSIS',
      items: [
        { to: '/findings', label: 'Findings', icon: <ShieldAlert className="h-4 w-4" />, badge: '52 fixed' },
        { to: '/stages', label: 'Stage Analysis', icon: <Layers className="h-4 w-4" /> },
        { to: '/policy', label: 'Runtime Policy', icon: <Lock className="h-4 w-4" /> },
      ],
    },
    {
      title: 'REPORTS',
      items: [
        { to: '/checklist', label: 'Fix Checklist', icon: <CheckSquare className="h-4 w-4" /> },
        { to: '/evidence', label: 'Evidence', icon: <FileCheck2 className="h-4 w-4" /> },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="main-sidebar"
        aria-label="GateRail Main Navigation"
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col shrink-0 border-r border-slate-200/90 bg-white transition-all duration-200 ease-in-out dark:border-slate-800/80 dark:bg-[#111A2E] lg:static ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'} w-72`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800/80">
          <Logo collapsed={isCollapsed} />

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onMobileClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close navigation drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Grouped Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="flex-1 space-y-6 overflow-y-auto px-3 py-4"
        >
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => (
                <NavItem
                  key={item.to}
                  to={item.to}
                  label={item.label}
                  icon={item.icon}
                  badge={item.badge}
                  isCollapsed={isCollapsed}
                  onClick={() => {
                    if (isMobileOpen) onMobileClose();
                  }}
                />
              ))}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer with Sample Data Info Card & Collapse Toggle */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800/80">
          {!isCollapsed ? (
            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs dark:border-blue-900/50 dark:bg-blue-950/30">
              <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-300">
                <Database className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Sample Data Mode</span>
              </div>
              <p className="mt-1 text-[11px] text-blue-700/90 dark:text-blue-300/80 leading-relaxed">
                Showing verified test runs #42–#38 until live FastAPI backend is connected.
              </p>
            </div>
          ) : (
            <div
              className="flex justify-center text-blue-600 dark:text-blue-400 py-1"
              title="Sample Data Mode"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
            </div>
          )}

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="mt-2.5 hidden w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
