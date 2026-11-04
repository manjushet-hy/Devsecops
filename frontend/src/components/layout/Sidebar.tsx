/**
 * SOC Sidebar Component
 * Left-side navigation bar styled in deep navy (#0F172A) adhering to the Security Operations Center theme.
 * Links to all 7 primary dashboard views with semantic icons and accessible ARIA attributes.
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
  X,
} from 'lucide-react';
import { NavItem } from './NavItem';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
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
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs transition-opacity md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar aside */}
      <aside
        id="main-sidebar"
        aria-label="Sidebar Navigation"
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col bg-[#0F172A] text-slate-200 transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7A1F2B] text-white shadow-xs">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold tracking-wider text-white uppercase">
                DevSecOps
              </div>
              <div className="text-[10px] text-slate-400">Policy-as-Code</div>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
            aria-label="Close navigation sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Primary Security Navigation"
          className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
        >
          <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Security Gates & Audit
          </div>
          {navItems.map((item) => (
            <NavItem
              key={item.to}
              to={item.to}
              label={item.label}
              icon={item.icon}
              onClick={onClose}
            />
          ))}
        </nav>

        {/* Sidebar Footer info */}
        <div className="border-t border-slate-800/80 p-3.5 text-xs">
          <div className="rounded-lg bg-slate-900/80 p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium text-slate-400 uppercase">Enforcement</span>
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <p className="mt-1 text-[11px] font-semibold text-slate-300">Kyverno + AWS ECR</p>
            <p className="mt-0.5 text-[10px] text-slate-500">Strict Gate Evaluation</p>
          </div>
        </div>
      </aside>
    </>
  );
};
