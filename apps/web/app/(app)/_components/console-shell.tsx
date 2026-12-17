'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { ConsoleSidebar } from './console-sidebar';
import { ConsoleHeader } from './console-header';
import { CommandPalette } from './command-palette';
import { CONSOLE_FOCUS_RING } from './console-nav-links';
import {
  ConsoleThemeProvider,
  useConsoleTheme,
  type ConsoleTheme,
} from './console-theme';

const SIDEBAR_STORAGE_KEY = 'pathixo_console_sidebar_collapsed';

interface ConsoleShellProps {
  children: React.ReactNode;
  initialCollapsed?: boolean;
  initialTheme?: ConsoleTheme;
}

export function ConsoleShell({
  children,
  initialCollapsed = false,
  initialTheme = 'light',
}: ConsoleShellProps) {
  return (
    <ConsoleThemeProvider initialTheme={initialTheme}>
      <ConsoleShellFrame initialCollapsed={initialCollapsed}>
        {children}
      </ConsoleShellFrame>
    </ConsoleThemeProvider>
  );
}

function ConsoleShellFrame({
  children,
  initialCollapsed,
}: {
  children: React.ReactNode;
  initialCollapsed: boolean;
}) {
  const pathname = usePathname();
  const { resolvedTheme } = useConsoleTheme();
  const [collapsed, setCollapsed] = React.useState(initialCollapsed);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const isFirstRender = React.useRef(true);

  // Persist sidebar preference in a cookie so SSR renders the exact width on reload
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    try {
      document.cookie = `${SIDEBAR_STORAGE_KEY}=${String(collapsed)}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie access errors
    }
  }, [collapsed]);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => !prev);
  };

  return (
    <div
      data-theme={resolvedTheme}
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
