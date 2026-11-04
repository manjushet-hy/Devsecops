/**
 * SaaS Sidebar Navigation Component
 * Light white surface with thin border, collapsible to an icon rail on desktop,
 * and slide-out drawer on mobile. Collapsed state is persisted via safeStorage.
 */

import React from 'react';
import {
  LayoutDashboard,
  GitBranch,
  ShieldAlert,
  Layers,
  CheckSquare,
  Lock,
  FileCheck2,
  Shield,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { NavItem } from './NavItem';

interface SidebarProps {
  isMobileOpen: boolean;
  onMobileClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen,
  onMobileClose,
  isCollapsed,
  onToggleCollapse,
}) => {
  const navItems = [
    { to: '/', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: '/runs', label: 'Pipeline Runs', icon: <GitBranch className="h-4 w-4" /> },
    { to: '/findings', label: 'Findings', icon: <ShieldAlert className="h-4 w-4" /> },
    { to: '/stages', label: 'Stage Analysis', icon: <Layers className="h-4 w-4" /> },
    { to: '/checklist', label: 'Fix Checklist', icon: <CheckSquare className="h-4 w-4" /> },
    { to: '/runtime-policy', label: 'Runtime Policy', icon: <Lock className="h-4 w-4" /> },
    { to: '/evidence', label: 'Evidence', icon: <FileCheck2 className="h-4 w-4" /> },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity md:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Aside */}
      <aside
        id="main-sidebar"
        aria-label="Primary Dashboard Navigation"
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col border-r border-slate-200/90 bg-white transition-all duration-200 ease-in-out dark:border-slate-800/80 dark:bg-[#111A2E] md:static ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-20' : 'md:w-64'} w-72`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-soft">
              <Shield className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <div className="text-xs font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  DevSecOps Platform
                </div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Policy-as-Code
                </div>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onMobileClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 md:hidden dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close navigation drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Security Navigation"
          className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
        >
          {!isCollapsed && (
            <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              Security Gates
            </div>
          )}

          {navItems.map((item) => (
            <NavItem
              key={item.to}
              to={item.to}
              label={item.label}
              icon={item.icon}
              isCollapsed={isCollapsed}
              onClick={onMobileClose}
            />
          ))}
        </nav>

        {/* Sidebar Footer with Collapse Toggle */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800/60">
          {/* Metadata pill without misleading live dot */}
          {!isCollapsed && (
            <div className="mb-2 rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="text-[10px] font-medium text-slate-500 uppercase dark:text-slate-400">
                Admission Control
              </div>
              <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                Kyverno + ECR
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                6 Pipeline Gates Enforced
              </p>
            </div>
          )}

          {/* Desktop Collapse / Expand Rail Button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden w-full items-center justify-center gap-2 rounded-xl p-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 md:flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label={isCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar to icon rail'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse rail</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
