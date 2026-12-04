import type { Metadata } from 'next';
import { ConsoleShell } from './_components/console-shell';

export const metadata: Metadata = {
  title: 'Workspace',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div data-theme="light" className="min-h-screen bg-canvas text-text-primary">
      <ConsoleShell>{children}</ConsoleShell>
    </div>
  );
}
