import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { ConsoleShell } from './_components/console-shell';
import {
  CONSOLE_THEME_COOKIE_KEY,
  parseConsoleTheme,
} from './_components/console-theme-shared';

export const metadata: Metadata = {
  title: 'Workspace',
  robots: {
    index: false,
    follow: false,
  },
};

const SIDEBAR_COOKIE_KEY = 'pathixo_console_sidebar_collapsed';

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  if (!user) {
    const headerStore = await headers();
    const rawNext = headerStore.get('x-pathixo-next');
    const safeNext =
      rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')
        ? rawNext
        : null;
    redirect(safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : '/login');
  }

  const cookieStore = await cookies();
  const initialCollapsed = cookieStore.get(SIDEBAR_COOKIE_KEY)?.value === 'true';
  const initialTheme = parseConsoleTheme(
    cookieStore.get(CONSOLE_THEME_COOKIE_KEY)?.value
  );

  return (
    <ConsoleShell
      initialCollapsed={initialCollapsed}
      initialTheme={initialTheme}
      user={{ name: user.name, email: user.email, role: user.role }}
    >
      {children}
    </ConsoleShell>
  );
}
