'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { ConsoleSidebar } from './console-sidebar';
import { ConsoleHeader } from './console-header';
import { CommandPalette } from './command-palette';
import { CONSOLE_FOCUS_RING } from './console-nav-links';

const SIDEBAR_STORAGE_KEY = 'pathixo_console_sidebar_collapsed';

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);

  // Hydrate sidebar preference after mount to avoid SSR mismatch
  React.useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === 'true') {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.sessionStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

  return (
    <div
      data-theme="light"
      className="min-h-screen bg-canvas text-text-primary flex"
    >
      <a
        href="#main-content"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-border focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-text-primary ${CONSOLE_FOCUS_RING}`}
      >
        Skip to main content
      </a>

      <ConsoleSidebar
        pathname={pathname}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ConsoleHeader
          pathname={pathname}
          mobileOpen={mobileOpen}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
        />

        <main id="main-content" className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
