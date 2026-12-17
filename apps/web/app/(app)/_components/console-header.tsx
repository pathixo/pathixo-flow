'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, LogOut, Menu, Search } from 'lucide-react';
import { cn } from '@pathixo/ui';
import { CONSOLE_NAV_ITEMS } from './console-nav';
import { CONSOLE_FOCUS_RING } from './console-nav-links';

interface ConsoleHeaderProps {
  pathname: string;
  mobileOpen: boolean;
  onOpenMobile: () => void;
  onOpenPalette: () => void;
}

export function ConsoleHeader({
  pathname,
  mobileOpen,
  onOpenMobile,
  onOpenPalette,
}: ConsoleHeaderProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = React.useState(false);
  const [signOutError, setSignOutError] = React.useState<string | null>(null);

  const currentItem =
    CONSOLE_NAV_ITEMS.filter(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    ).sort((a, b) => b.href.length - a.href.length)[0] ?? CONSOLE_NAV_ITEMS[0];

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);
    try {
      const response = await fetch('/api/v1/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setSignOutError('Unable to sign out. Please try again.');
        return;
      }
      router.push('/login');
      router.refresh();
    } catch {
      setSignOutError('Network error while signing out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-12 shrink-0 border-b border-border bg-surface px-4 lg:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation drawer"
          aria-expanded={mobileOpen}
          className={cn(
            'lg:hidden flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary hover:text-text-primary',
            CONSOLE_FOCUS_RING
          )}
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
          <Link
            href="/workspace"
            className={cn(
              'text-text-secondary hover:text-text-primary transition-colors rounded px-1',
              CONSOLE_FOCUS_RING
            )}
          >
            Workspace
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-text-secondary" aria-hidden="true" />
          <span
            className="font-medium text-text-primary truncate"
            aria-current="page"
          >
            {currentItem?.label ?? 'Overview'}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Search workspace (open command palette)"
          className={cn(
            'flex h-8 items-center gap-3 rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-secondary hover:text-text-primary transition-colors',
            CONSOLE_FOCUS_RING
          )}
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Search or run a command...</span>
          <kbd className="hidden sm:inline-flex items-center rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-text-secondary">
            Ctrl + K
          </kbd>
        </button>

        <div
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-brand-subtle text-xs font-semibold text-brand"
          title="Operator"
          aria-label="Operator initials"
        >
          OP
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          aria-label="Sign out"
          title="Sign out"
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50',
            CONSOLE_FOCUS_RING
          )}
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        {signOutError && (
          <span role="alert" className="text-xs text-danger">
            {signOutError}
          </span>
        )}
      </div>
    </header>
  );
}
