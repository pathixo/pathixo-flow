import * as React from 'react';
import { cn } from '../lib/utils';

export interface EmptyStateProps {
  /** Optional icon rendered above the title */
  icon?: React.ReactNode;
  /** Short, clear heading */
  title: string;
  /** Concise explanation of what will appear here */
  description: string;
  /** Optional single functional action (e.g., a Link or Button) */
  action?: React.ReactNode;
  className?: string;
}

/**
 * Centered empty-state container using semantic design tokens.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface px-6 py-12 text-center',
        className
      )}
    >
      {icon && (
        <div
          className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-text-secondary">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
