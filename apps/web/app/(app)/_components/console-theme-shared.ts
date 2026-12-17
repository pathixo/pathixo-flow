export type ConsoleTheme = 'light' | 'dark' | 'system';
export type ResolvedConsoleTheme = 'light' | 'dark';

export const CONSOLE_THEME_COOKIE_KEY = 'pathixo_console_theme';

export function parseConsoleTheme(value?: string): ConsoleTheme {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }
  return 'light';
}
