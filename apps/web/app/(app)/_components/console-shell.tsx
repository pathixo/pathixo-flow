'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  GitBranch,
  MessageSquare,
  Mail,
  Receipt,
  Activity,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { cn } from '@pathixo/ui';
import { CONSOLE_NAV_ITEMS, type ConsoleNavItem } from './console-nav';

const SIDEBAR_STORAGE_KEY = 'pathixo_console_sidebar_collapsed';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

const NAV_ICONS: Record<ConsoleNavItem['id'], React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  workflows: GitBranch,
  whatsapp: MessageSquare,
  email: Mail,
  ledger: Receipt,
  operations: Activity,
  settings: Settings,
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapFocus(container: HTMLElement | null, e: KeyboardEvent) {
  if (e.key !== 'Tab' || !container) return;
  const focusable = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  );
  if (focusable.length === 0) return;

  const first = focusable[0]!;
  const last = focusable[focusable.length - 1]!;

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [paletteQuery, setPaletteQuery] = React.useState('');

  const mobileTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = React.useRef<HTMLElement | null>(null);
  const paletteTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const paletteDialogRef = React.useRef<HTMLDivElement | null>(null);
  const paletteInputRef = React.useRef<HTMLInputElement | null>(null);

  // Hydrate sidebar collapsed state after mount to avoid SSR mismatch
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

  const toggleCollapsed = () => {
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

  // Lock background scroll, trap focus, and close on Escape or desktop breakpoint
  const wasMobileOpen = React.useRef(false);
  React.useEffect(() => {
    if (!mobileOpen) {
      if (wasMobileOpen.current) {
        wasMobileOpen.current = false;
        mobileTriggerRef.current?.focus();
      }
      return;
    }

    wasMobileOpen.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      const firstFocusable =
        mobileDrawerRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      firstFocusable?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      trapFocus(mobileDrawerRef.current, e);
    };
    window.addEventListener('keydown', handleKeyDown);

    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setMobileOpen(false);
      }
    };
    mediaQuery.addEventListener('change', handleMediaChange);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, [mobileOpen]);

  // Global Cmd+K / Ctrl+K shortcut for command palette placeholder
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Move focus into palette on open; restore focus to trigger on close
  const wasPaletteOpen = React.useRef(false);
  React.useEffect(() => {
    if (paletteOpen) {
      wasPaletteOpen.current = true;
      requestAnimationFrame(() => {
        paletteInputRef.current?.focus();
      });
    } else if (wasPaletteOpen.current) {
      wasPaletteOpen.current = false;
      setPaletteQuery('');
      paletteTriggerRef.current?.focus();
    }
  }, [paletteOpen]);

  // Close palette on Escape and trap Tab focus
  React.useEffect(() => {
    if (!paletteOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        return;
      }
      trapFocus(paletteDialogRef.current, e);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paletteOpen]);

  const normalizedQuery = paletteQuery.trim().toLowerCase();
  const filteredNavItems = normalizedQuery
    ? CONSOLE_NAV_ITEMS.filter(
        (item) =>
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.href.toLowerCase().includes(normalizedQuery)
      )
    : CONSOLE_NAV_ITEMS;

  const currentItem =
    CONSOLE_NAV_ITEMS.find((item) => item.href === pathname) ?? CONSOLE_NAV_ITEMS[0];

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex flex-col gap-1 px-2 py-3" aria-label="Workspace navigation">
      {CONSOLE_NAV_ITEMS.map((item) => {
        const Icon = NAV_ICONS[item.id];
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              if (isMobile) setMobileOpen(false);
            }}
            aria-current={isActive ? 'page' : undefined}
            title={!isMobile && collapsed ? item.label : undefined}
            className={cn(
              'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors min-h-[36px]',
              FOCUS_RING,
              isActive
                ? 'bg-surface text-text-primary shadow-xs border border-border'
                : 'text-text-secondary hover:bg-surface-subtle hover:text-text-primary border border-transparent',
              !isMobile && collapsed && 'justify-center px-2'
            )}
          >
            <Icon
              className={cn(
                'h-4 w-4 shrink-0',
                isActive ? 'text-brand' : 'text-text-muted'
              )}
            />
            {(isMobile || !collapsed) && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas text-text-primary flex">
      {/* Desktop Sidebar (240px expanded / 64px collapsed) */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 border-r border-border bg-surface-subtle transition-[width] duration-150',
          collapsed ? 'w-16' : 'w-60'
        )}
        aria-label="Sidebar"
      >
        <div
          className={cn(
            'h-12 flex items-center border-b border-border px-3',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          {!collapsed && (
            <Link
              href="/workspace"
              className={cn('flex items-center gap-2 rounded-md px-1 py-0.5', FOCUS_RING)}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded bg-brand text-white text-xs font-bold">
                F
              </span>
              <span className="text-sm font-semibold tracking-tight text-text-primary">
                Flow Console
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:bg-surface hover:text-text-primary transition-colors',
              FOCUS_RING
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks(false)}</div>
      </aside>

      {/* Mobile Overlay Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-text-primary/30"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            ref={mobileDrawerRef}
            id="mobile-console-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation drawer"
            className="relative z-10 flex w-60 max-w-[80vw] flex-col border-r border-border bg-surface-subtle"
          >
            <div className="h-12 flex items-center justify-between border-b border-border px-3">
              <Link
                href="/workspace"
                onClick={() => setMobileOpen(false)}
                className={cn('flex items-center gap-2 rounded-md px-1 py-0.5', FOCUS_RING)}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded bg-brand text-white text-xs font-bold">
                  F
                </span>
                <span className="text-sm font-semibold tracking-tight text-text-primary">
                  Flow Console
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation drawer"
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:bg-surface hover:text-text-primary',
                  FOCUS_RING
                )}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavLinks(true)}</div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* 48px Top Header */}
        <header className="sticky top-0 z-30 h-12 shrink-0 border-b border-border bg-surface px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation drawer"
              aria-expanded={mobileOpen}
              aria-controls="mobile-console-drawer"
              className={cn(
                'lg:hidden flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary hover:text-text-primary',
                FOCUS_RING
              )}
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <Link
                href="/workspace"
                className={cn(
                  'text-text-secondary hover:text-text-primary transition-colors rounded px-1',
                  FOCUS_RING
                )}
              >
                Workspace
              </Link>
              <span className="text-text-muted" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-text-primary truncate">
                {currentItem?.label ?? 'Overview'}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              ref={paletteTriggerRef}
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className={cn(
                'flex h-8 items-center gap-2 rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-secondary hover:text-text-primary transition-colors',
                FOCUS_RING
              )}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden sm:inline-flex items-center rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
                Ctrl+K
              </kbd>
            </button>

            <div
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-subtle text-xs font-semibold text-text-primary"
              title="Operator"
              aria-label="User menu placeholder"
            >
              OP
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Command Palette Placeholder Overlay */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-text-primary/30 pt-20 px-4"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            ref={paletteDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="w-full max-w-lg rounded-md border border-border bg-surface shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
              <Search className="h-4 w-4 text-text-muted" />
              <input
                ref={paletteInputRef}
                type="text"
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredNavItems.length > 0) {
                    e.preventDefault();
                    const target = filteredNavItems[0]!;
                    setPaletteOpen(false);
                    router.push(target.href);
                  }
                }}
                placeholder="Jump to workspace section..."
                aria-label="Command palette search"
                className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className={cn(
                  'rounded border border-border px-1.5 py-0.5 text-[11px] font-mono text-text-muted hover:text-text-primary',
                  FOCUS_RING
                )}
              >
                Esc
              </button>
            </div>
            <div className="p-2">
              <p className="px-2 py-1.5 text-xs text-text-muted">
                Command palette placeholder — quick navigation
              </p>
              <div className="flex flex-col gap-0.5">
                {filteredNavItems.length > 0 ? (
                  filteredNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setPaletteOpen(false)}
                      className={cn(
                        'flex items-center justify-between rounded-md px-2.5 py-2 text-sm text-text-secondary hover:bg-surface-subtle hover:text-text-primary',
                        FOCUS_RING
                      )}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs font-mono text-text-muted">{item.href}</span>
                    </Link>
                  ))
                ) : (
                  <p className="px-2.5 py-3 text-sm text-text-muted">
                    No matching workspace sections.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
