'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  GitBranch,
  MessageSquare,
  Mail,
  Receipt,
  Activity,
  Settings,
} from 'lucide-react';
import { cn } from '@pathixo/ui';
import {
  CONSOLE_NAV_GROUPS,
  CONSOLE_NAV_ITEMS,
  type ConsoleNavItem,
} from './console-nav';

export const CONSOLE_FOCUS_RING =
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

interface ConsoleNavLinksProps {
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function ConsoleNavLinks({
  pathname,
  collapsed = false,
  onNavigate,
}: ConsoleNavLinksProps) {
  return (
    <nav className="flex flex-col gap-4 px-2.5 py-3" aria-label="Workspace navigation">
      {CONSOLE_NAV_GROUPS.map((group) => {
        const items = CONSOLE_NAV_ITEMS.filter((item) => item.group === group.key);
        if (items.length === 0) return null;

        return (
          <div key={group.key} className="flex flex-col gap-0.5">
            {group.label && !collapsed && (
              <div className="px-2.5 pb-1 text-xs font-medium uppercase tracking-wider text-text-secondary">
                {group.label}
              </div>
            )}
            {items.map((item) => {
              const Icon = NAV_ICONS[item.id];
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  {...(onNavigate ? { onClick: onNavigate } : {})}
                  {...(collapsed ? { title: item.label, 'aria-label': item.label } : {})}
                  className={cn(
                    'flex min-h-9 items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                    CONSOLE_FOCUS_RING,
                    isActive
                      ? 'bg-brand-subtle text-text-primary'
                      : 'text-text-secondary hover:bg-surface hover:text-text-primary',
                    collapsed && 'justify-center px-2'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-brand' : 'text-text-secondary'
                    )}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
