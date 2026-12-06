'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@pathixo/ui';

/**
 * Root error boundary.
 *
 * Renders a calm, generic recovery screen. Error messages and digests are
 * only surfaced outside production; the reset affordance retries the failed
 * segment without a full page reload.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isProduction = process.env.NODE_ENV === 'production';

  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-16 text-text-primary antialiased">
      <div className="w-full max-w-md">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-text-muted">
          Error
        </p>
        <h1 className="mt-4 text-[32px] font-semibold leading-[38px] tracking-[-0.02em] text-text-primary">
          Something went wrong
        </h1>
        <p role="alert" className="mt-3 text-sm leading-5 text-text-secondary">
          This page could not be displayed. Try again, and if the problem
          persists, contact the Pathixo engineering team.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button type="button" variant="primary" size="md" onClick={reset}>
            Try again
          </Button>
          <Button asChild variant="outline" size="md">
            <Link href="/">Go home</Link>
          </Button>
        </div>
        {!isProduction && (
          <div className="mt-8 border-t border-border pt-4">
            <p className="text-xs font-medium text-text-secondary">
              Development details
            </p>
            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-md bg-surface-subtle p-3 font-mono text-xs leading-4 text-text-secondary">
              {error.message}
              {error.digest ? `\n\ndigest: ${error.digest}` : ''}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
