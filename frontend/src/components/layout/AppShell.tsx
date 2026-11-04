/**
 * SaaS AppShell Layout Component
 * Coordinates the master application layout:
 * - Collapsible icon rail / expanded white-and-blue sidebar
 * - Minimalist top bar with Command Palette trigger
 * - Global accessible Command Palette modal
 * - Max content container (~1440px) on 8-pixel spacing grid
 */

import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from './CommandPalette';
import { safeStorage } from '../../utils/storage';

const SIDEBAR_COLLAPSED_KEY = 'devsecops_sidebar_collapsed';

export const AppShell: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Initialize sidebar collapsed state from safeStorage
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return safeStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
  });

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      safeStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      return next;
    });
  };

  return (
    <div className="flex min-h-screen bg-slate-50/70 font-sans text-slate-900 transition-colors duration-200 dark:bg-[#0B1220] dark:text-slate-100">
      {/* Navigation Sidebar */}
      <Sidebar
        isMobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Main Execution View */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <Topbar
          onMenuToggle={() => setMobileOpen((prev) => !prev)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        />

        <main id="main-content" className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Accessible Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
};
