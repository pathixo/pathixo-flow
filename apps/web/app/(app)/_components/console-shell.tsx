'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@pathixo/ui';
import { ConsoleSidebar, type ConsoleUserSummary } from './console-sidebar';
import { ConsoleHeader } from './console-header';
import { CommandPalette } from './command-palette';
import { CONSOLE_FOCUS_RING } from './console-nav-links';
import { ConsoleToastProvider } from './console-toast';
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
  user?: ConsoleUserSummary;
}

export function ConsoleShell({
  children,
  initialCollapsed = false,
  initialTheme = 'light',
  user,
}: ConsoleShellProps) {
  return (
    <ConsoleThemeProvider initialTheme={initialTheme}>
      <ConsoleToastProvider>
        <ConsoleShellFrame initialCollapsed={initialCollapsed} {...(user ? { user } : {})}>
          {children}
        </ConsoleShellFrame>
      </ConsoleToastProvider>
    </ConsoleThemeProvider>
  );
}

function ConsoleShellFrame({
  children,
  initialCollapsed,
  user,
}: {
  children: React.ReactNode;
  initialCollapsed: boolean;
  user?: ConsoleUserSummary;
}) {
  const pathname = usePathname();
  const { resolvedTheme } = useConsoleTheme();
  const [collapsed, setCollapsed] = React.useState(initialCollapsed);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const isFirstRender = React.useRef(true);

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
      className={cn(
        'min-h-screen bg-canvas text-text-primary flex',
        resolvedTheme === 'dark' && 'dark'
      )}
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
        {...(user ? { user } : {})}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ConsoleHeader
          pathname={pathname}
          mobileOpen={mobileOpen}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          {...(user ? { user } : {})}
        />

        <main id="main-content" className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
