'use client';

import * as React from 'react';
import { Monitor, Moon, Palette, Sun } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, cn } from '@pathixo/ui';
import { CONSOLE_FOCUS_RING } from '../../../_components/console-nav-links';
import {
  useConsoleTheme,
  type ConsoleTheme,
} from '../../../_components/console-theme';

interface ThemeOption {
  value: ConsoleTheme;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    value: 'light',
    label: 'Light',
    description: 'Warm neutral console canvas',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'Low-glare dark workspace',
    icon: Moon,
  },
  {
    value: 'system',
    label: 'System',
    description: 'Match your OS preference',
    icon: Monitor,
  },
];

export function AppearanceCard() {
  const { theme, resolvedTheme, setTheme } = useConsoleTheme();
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % THEME_OPTIONS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    }
    if (nextIndex === null) return;

    e.preventDefault();
    const nextOption = THEME_OPTIONS[nextIndex];
    if (nextOption) {
      setTheme(nextOption.value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
              aria-hidden="true"
            >
              <Palette className="h-4 w-4" />
            </div>
            <div>
              <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                Appearance
              </CardTitle>
              <p className="mt-0.5 text-xs text-text-secondary">
                Choose how the authenticated console looks across all workspace views.
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-xs font-medium text-text-secondary capitalize">
            Active: {resolvedTheme}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        <div
          role="radiogroup"
          aria-label="Console theme"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {THEME_OPTIONS.map((option, index) => {
            const Icon = option.icon;
            const selected = theme === option.value;
            return (
              <button
                key={option.value}
                ref={(el) => {
                  buttonRefs.current[index] = el;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTheme(option.value)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={cn(
                  'flex items-start gap-3 rounded-md border p-3.5 text-left transition-colors',
                  selected
                    ? 'border-brand bg-brand-subtle text-text-primary'
                    : 'border-border bg-surface hover:bg-surface-subtle text-text-secondary hover:text-text-primary',
                  CONSOLE_FOCUS_RING
                )}
              >
                <div
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-md border',
                    selected
                      ? 'border-brand/30 bg-surface text-brand'
                      : 'border-border bg-surface-subtle text-text-secondary'
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-text-primary">
                    {option.label}
                  </div>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
