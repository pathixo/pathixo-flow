import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@pathixo/ui';

export const metadata: Metadata = {
  title: 'Page not found',
};

/**
 * Root 404 boundary.
 *
 * `app/layout.tsx` is theme-neutral, so this page applies the dark marketing
 * palette itself (`data-theme="dark"` + `dark`). All colors resolve from
 * `@pathixo/design-tokens`; the dark canvas token is `#08090A`.
 */
export default function NotFound() {
  return (
    <div
      data-theme="dark"
      className="dark flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-16 text-text-primary antialiased"
    >
      <div className="w-full max-w-md">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-text-muted">
          404
        </p>
        <h1 className="mt-4 text-[32px] font-semibold leading-[38px] tracking-[-0.02em] text-text-primary">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-5 text-text-secondary">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-8">
          <Button asChild variant="primary" size="md">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
