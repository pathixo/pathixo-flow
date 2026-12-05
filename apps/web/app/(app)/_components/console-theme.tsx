'use client';

import * as React from 'react';

export type ConsoleTheme = 'light' | 'dark' | 'system';
export type ResolvedConsoleTheme = 'light' | 'dark';

export const CONSOLE_THEME_COOKIE_KEY = 'pathixo_console_theme';

export function parseConsoleTheme(value?: string): ConsoleTheme {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }
  return 'light';
}

interface ConsoleThemeContextValue {
  theme: ConsoleTheme;
  resolvedTheme: ResolvedConsoleTheme;
  setTheme: (theme: ConsoleTheme) => void;
}

const ConsoleThemeContext = React.createContext<ConsoleThemeContextValue | null>(
  null
);

interface ConsoleThemeProviderProps {
  initialTheme?: ConsoleTheme;
  children: React.ReactNode;
}

export function ConsoleThemeProvider({
  initialTheme = 'light',
  children,
}: ConsoleThemeProviderProps) {
  const [theme, setTheme] = React.useState<ConsoleTheme>(initialTheme);
  const [systemTheme, setSystemTheme] =
    React.useState<ResolvedConsoleTheme>('light');
  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemTheme = () => {
      setSystemTheme(mediaQuery.matches ? 'dark' : 'light');
    };

    updateSystemTheme();
    mediaQuery.addEventListener('change', updateSystemTheme);
    return () => mediaQuery.removeEventListener('change', updateSystemTheme);
  }, []);

  const resolvedTheme: ResolvedConsoleTheme =
    theme === 'system' ? systemTheme : theme;

  // Persist user preference in a cookie so SSR renders the exact theme on reload
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    try {
      document.cookie = `${CONSOLE_THEME_COOKIE_KEY}=${theme}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie access errors
    }
  }, [theme]);

  // Sync data-theme to <html> so Radix portals (Dialog/Drawer) inherit the active console theme
  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    return () => {
      document.documentElement.removeAttribute('data-theme');
    };
  }, [resolvedTheme]);

  const value = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme]
  );

  return (
    <ConsoleThemeContext.Provider value={value}>
      {children}
    </ConsoleThemeContext.Provider>
  );
}

export function useConsoleTheme(): ConsoleThemeContextValue {
  const context = React.useContext(ConsoleThemeContext);
  if (!context) {
    throw new Error('useConsoleTheme must be used within a ConsoleThemeProvider');
  }
  return context;
}
