'use client';

import * as React from 'react';
import Link from 'next/link';
import { Briefcase, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  cn,
} from '@pathixo/ui';
import { CONSOLE_FOCUS_RING, ConsoleNavLinks } from './console-nav-links';

export interface ConsoleUserSummary {
  name: string;
  email: string;
  role: 'operator' | 'lead' | 'admin';
}

export function getUserInitials(name?: string): string {
  if (!name) return 'OP';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'OP';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

function formatRoleLabel(role?: ConsoleUserSummary['role']): string {
  if (role === 'admin') return 'Workspace Admin';
  if (role === 'lead') return 'Engineering Lead';
  return 'Platform Engineer';
}

interface ConsoleSidebarProps {
  pathname: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  user?: ConsoleUserSummary;
}

function SidebarWorkspaceBlock({ collapsed }: { collapsed: boolean }) {
  if (collapsed) return null;
  return (
    <div className="px-3 pt-3 pb-1">
      <div className="mb-1 text-xs font-medium text-text-secondary">Workspace</div>
      <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm font-medium text-text-primary">
        <Briefcase className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
        <span className="truncate">Acme Retail</span>
      </div>
    </div>
  );
}

function SidebarOperatorFooter({
  collapsed,
  user,
}: {
  collapsed: boolean;
  user?: ConsoleUserSummary;
}) {
  const initials = getUserInitials(user?.name);
  const displayName = user?.name ?? 'Operations';
  const roleLabel = formatRoleLabel(user?.role);

  return (
    <div className="shrink-0 border-t border-border p-3">
      <div
        className={cn(
          'flex items-center gap-2.5',
          collapsed && 'justify-center'
        )}
      >
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-brand-subtle text-xs font-semibold text-brand"
          aria-hidden="true"
        >
          {initials}
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-text-primary">
              {displayName}
            </div>
            <div className="truncate text-xs text-text-secondary">
              {roleLabel}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ConsoleSidebar({
  pathname,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileOpenChange,
  user,
}: ConsoleSidebarProps) {
  const closedByBreakpointRef = React.useRef(false);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const closeAtDesktop = () => {
      closedByBreakpointRef.current = true;
      onMobileOpenChange(false);
    };
    if (mediaQuery.matches) {
      closeAtDesktop();
      return;
    }
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        closeAtDesktop();
      }
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, [mobileOpen, onMobileOpenChange]);

  return (
    <>
      {/* Pinned Desktop Sidebar (240px expanded / 56px collapsed) */}
      <aside
        id="console-sidebar"
        className={cn(
          'hidden lg:flex flex-col shrink-0 sticky top-0 h-screen border-r border-border bg-surface-subtle transition-[width] duration-150',
          collapsed ? 'w-14' : 'w-60'
        )}
        aria-label="Sidebar"
      >
        <div
          className={cn(
            'h-12 shrink-0 flex items-center border-b border-border px-3',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          {!collapsed && (
            <Link
              href="/workspace"
              className={cn('flex items-center gap-2 rounded-md px-1 py-0.5', CONSOLE_FOCUS_RING)}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-white text-xs font-bold">
                F
              </span>
              <span className="text-sm font-semibold tracking-tight text-text-primary">
                Flow{' '}
                <span className="font-normal text-text-secondary">by Pathixo</span>
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            aria-controls="console-sidebar"
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:bg-surface hover:text-text-primary transition-colors',
              CONSOLE_FOCUS_RING
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <SidebarWorkspaceBlock collapsed={collapsed} />

        <div className="flex-1 overflow-y-auto">
          <ConsoleNavLinks pathname={pathname} collapsed={collapsed} />
        </div>

        <SidebarOperatorFooter collapsed={collapsed} {...(user ? { user } : {})} />
      </aside>

      {/* Mobile Overlay Drawer via Radix Drawer */}
      <Drawer open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <DrawerContent
          side="left"
          className="w-60 max-w-xs p-0 bg-surface-subtle lg:hidden"
          onCloseAutoFocus={(e) => {
            if (closedByBreakpointRef.current) {
              closedByBreakpointRef.current = false;
              e.preventDefault();
            }
          }}
        >
          <DrawerHeader className="h-12 shrink-0 flex-row items-center justify-between border-b border-border px-3 space-y-0">
            <Link
              href="/workspace"
              onClick={() => onMobileOpenChange(false)}
              className={cn('flex items-center gap-2 rounded-md px-1 py-0.5', CONSOLE_FOCUS_RING)}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-white text-xs font-bold">
                F
              </span>
              <DrawerTitle className="text-sm font-semibold tracking-tight text-text-primary">
                Flow{' '}
                <span className="font-normal text-text-secondary">by Pathixo</span>
              </DrawerTitle>
            </Link>
          </DrawerHeader>

          <SidebarWorkspaceBlock collapsed={false} />

          <div className="flex-1 overflow-y-auto">
            <ConsoleNavLinks
              pathname={pathname}
              onNavigate={() => onMobileOpenChange(false)}
            />
          </div>

          <SidebarOperatorFooter collapsed={false} {...(user ? { user } : {})} />
        </DrawerContent>
      </Drawer>
    </>
  );
}
