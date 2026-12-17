'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
} from 'lucide-react';
import { cn } from '@pathixo/ui';
import { CONSOLE_NAV_ITEMS } from './console-nav';
import { CONSOLE_FOCUS_RING } from './console-nav-links';
import {
  getUserInitials,
  type ConsoleUserSummary,
} from './console-sidebar';

interface ConsoleHeaderProps {
  pathname: string;
  mobileOpen: boolean;
  onOpenMobile: () => void;
  onOpenPalette: () => void;
  user?: ConsoleUserSummary;
}

export function ConsoleHeader({
  pathname,
  mobileOpen,
  onOpenMobile,
  onOpenPalette,
  user,
}: ConsoleHeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);
  const [signOutError, setSignOutError] = React.useState<string | null>(null);
  const menuContainerRef = React.useRef<HTMLDivElement | null>(null);
  const menuTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const pendingMenuFocusRef = React.useRef<'first' | 'last'>('first');

  const getEnabledMenuItems = React.useCallback((): HTMLElement[] => {
    if (!menuRef.current) return [];
    return Array.from(
      menuRef.current.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])'
      )
    );
  }, []);

  const currentItem =
    CONSOLE_NAV_ITEMS.filter(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    ).sort((a, b) => b.href.length - a.href.length)[0] ?? CONSOLE_NAV_ITEMS[0];

  React.useEffect(() => {
    if (!menuOpen) return;

    const initialItems = getEnabledMenuItems();
    const initialTarget =
      pendingMenuFocusRef.current === 'last'
        ? initialItems[initialItems.length - 1]
        : initialItems[0];
    initialTarget?.focus();

    const handlePointerDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(false);
        menuTriggerRef.current?.focus();
        return;
      }

      if (e.key === 'Tab') {
        setMenuOpen(false);
        return;
      }

      const items = getEnabledMenuItems();
      if (items.length === 0) return;

      const activeIndex = items.findIndex(
        (item) => item === document.activeElement
      );

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % items.length;
        items[nextIndex]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIndex =
          activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
        items[prevIndex]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, getEnabledMenuItems]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      pendingMenuFocusRef.current = e.key === 'ArrowUp' ? 'last' : 'first';
      setMenuOpen(true);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);
    try {
      const response = await fetch('/api/v1/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setSignOutError('Unable to sign out. Please try again.');
        return;
      }
      setMenuOpen(false);
      router.push('/login');
      router.refresh();
    } catch {
      setSignOutError('Network error while signing out.');
    } finally {
      setSigningOut(false);
    }
  };

  const initials = getUserInitials(user?.name);

  return (
    <header className="sticky top-0 z-30 h-12 shrink-0 border-b border-border bg-surface px-4 lg:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation drawer"
          aria-expanded={mobileOpen}
          className={cn(
            'lg:hidden flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary hover:text-text-primary',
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

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Search workspace (open command palette)"
          className={cn(
            'flex h-8 cursor-pointer items-center gap-3 rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-secondary hover:text-text-primary transition-colors',
            CONSOLE_FOCUS_RING
          )}
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">Search or run a command...</span>
          <kbd className="hidden md:inline-flex items-center rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-text-secondary">
            Ctrl + K
          </kbd>
        </button>

        {/* Profile Menu */}
        <div ref={menuContainerRef} className="relative">
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => {
              pendingMenuFocusRef.current = 'first';
              setMenuOpen((prev) => !prev);
            }}
            onKeyDown={handleTriggerKeyDown}
            aria-label="Open profile menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={cn(
              'flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-brand-subtle text-xs font-semibold text-brand transition-colors hover:border-brand/40',
              CONSOLE_FOCUS_RING
            )}
          >
            {initials}
          </button>

          {menuOpen && (
            <div
              ref={menuRef}
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 mt-2 w-60 rounded-md border border-border bg-surface p-1.5 shadow-lg"
            >
              <div className="border-b border-border px-2.5 py-2">
                <div className="truncate text-sm font-medium text-text-primary">
                  {user?.name ?? 'Operations'}
                </div>
                {user?.email && (
                  <div className="truncate text-xs text-text-secondary">
                    {user.email}
                  </div>
                )}
              </div>

              <div className="py-1">
                <Link
                  href="/workspace/settings"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-2 rounded-sm px-2.5 py-1.5 text-sm text-text-secondary hover:bg-surface-subtle hover:text-text-primary',
                    CONSOLE_FOCUS_RING
                  )}
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Workspace settings</span>
                </Link>
              </div>

              <div className="border-t border-border pt-1">
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm text-danger hover:bg-danger-bg transition-colors disabled:opacity-50',
                    CONSOLE_FOCUS_RING
                  )}
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
                </button>
                {signOutError && (
                  <p role="alert" className="px-2.5 py-1 text-xs text-danger">
                    {signOutError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
