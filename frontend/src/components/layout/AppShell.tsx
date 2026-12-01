/**
 * GateRail Master Layout Shell Component
 * Commercial admin layout matching DESIGN_BRIEF_v2.md:
 * - Left collapsible sidebar with grouped navigation and soft blue active pill
 * - Sticky top bar with search (Ctrl+K), notifications, fullscreen, user chip
 * - Content area with light grey-blue background (#F8FAFC in light mode, #0B1220 in dark mode)
 * - Maximum canvas width 1440px
 * - Accessible Command Palette dialog
 */

import React, { useState, useEffect, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from './CommandPalette';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { safeStorage } from '../../utils/storage';

const SIDEBAR_COLLAPSED_KEY = 'gaterail_sidebar_collapsed';

export const AppShell: React.FC = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return safeStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
  });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Sync collapsed state to safeStorage
  useEffect(() => {
    safeStorage.setItem(SIDEBAR_COLLAPSED_KEY, isCollapsed.toString());
  }, [isCollapsed]);

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => !prev);
  };

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-[#F8FAFC] dark:bg-[#0B1220] transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        onMobileClose={() => setIsMobileOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Main Content Column */}
      <div className="flex flex-1 flex-col min-w-0 w-full max-w-full overflow-x-hidden">
        {/* Top Header */}
        <Topbar
          onMenuToggle={() => setIsMobileOpen(true)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onToggleSidebarCollapse={handleToggleCollapse}
        />

        {/* Primary Page Canvas */}
        <main
          id="main-content"
          className="flex-1 w-full max-w-full px-4 py-6 sm:px-8 sm:py-8 overflow-x-hidden"
        >
          <div className="mx-auto w-full max-w-[1440px] min-w-0">
            <Suspense
              fallback={
                <div className="space-y-6 animate-fade-in" data-testid="route-suspense-fallback">
                  <SkeletonLoader className="h-12" />
                  <SkeletonLoader className="h-32" count={2} />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      {/* Accessible Command Palette Dialog */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
};
