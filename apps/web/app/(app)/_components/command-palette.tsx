'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  cn,
} from '@pathixo/ui';
import { CONSOLE_NAV_ITEMS } from './console-nav';
import { CONSOLE_FOCUS_RING } from './console-nav-links';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!e.repeat) {
          onOpenChange(!open);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = normalizedQuery
    ? CONSOLE_NAV_ITEMS.filter(
        (item) =>
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.href.toLowerCase().includes(normalizedQuery)
      )
    : CONSOLE_NAV_ITEMS;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-lg p-0 gap-0 overflow-hidden"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Quick navigation across workspace sections
        </DialogDescription>

        <div className="flex items-center gap-2 border-b border-border px-3 py-2.5 pr-12">
          <Search className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Enter' && filteredItems.length > 0) {
                e.preventDefault();
                const target = filteredItems[0]!;
                onOpenChange(false);
                router.push(target.href);
              }
            }}
            placeholder="Jump to workspace section..."
            aria-label="Command palette search"
            className="w-full rounded-sm bg-transparent px-1.5 py-1 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
        </div>

        <div className="p-2">
          <p className="px-2 py-1.5 text-xs text-text-secondary">
            Command palette placeholder — quick navigation
          </p>
          <div className="flex flex-col gap-0.5">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    'flex items-center justify-between rounded-md px-2.5 py-2 text-sm text-text-secondary hover:bg-surface-subtle hover:text-text-primary',
                    CONSOLE_FOCUS_RING
                  )}
                >
                  <span>{item.label}</span>
                  <span className="text-xs font-mono text-text-secondary">{item.href}</span>
                </Link>
              ))
            ) : (
              <p className="px-2.5 py-3 text-sm text-text-secondary">
                No matching workspace sections.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
