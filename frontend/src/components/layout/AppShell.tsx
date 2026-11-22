/**
 * Mission Control AppShell Layout Component
 * Modern layout matching mission_control_reference.html:
 * - Floating top pill navigation with brand logo, quick search, and theme toggle
 * - Global accessible Command Palette modal
 * - Centered max-width (1180px) content container with soft radial ambient mesh
 */

import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { CommandPalette } from './CommandPalette';

export const AppShell: React.FC = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1180px] px-4 pt-3 pb-14 sm:px-5">
        {/* Floating Top Navbar */}
        <Navbar onOpenCommandPalette={() => setCommandPaletteOpen(true)} />

        {/* Primary Page Outlet */}
        <main id="main-content" className="pt-2">
          <Outlet />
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
