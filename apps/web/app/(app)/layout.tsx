import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { ConsoleShell } from './_components/console-shell';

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
  const cookieStore = await cookies();
  const initialCollapsed = cookieStore.get(SIDEBAR_COOKIE_KEY)?.value === 'true';

  return (
    <div data-theme="light" className="min-h-screen bg-canvas text-text-primary">
      <ConsoleShell initialCollapsed={initialCollapsed}>{children}</ConsoleShell>
    </div>
  );
}
