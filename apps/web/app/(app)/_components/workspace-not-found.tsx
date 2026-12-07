import Link from 'next/link';
import { FileQuestion } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';

/**
 * Console-scoped 404 content. Shared by the `(app)` and `workspace`
 * boundaries so any unmatched console route stays inside the light shell.
 */
export function WorkspaceNotFound() {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-text-secondary">
          404
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight text-text-primary">
          Page not found
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          This workspace page does not exist or has moved.
        </p>
      </div>

      <EmptyState
        icon={<FileQuestion className="h-5 w-5" />}
        title="Nothing to show here"
        headingLevel="h2"
        description="Check the address, or return to the workspace overview to continue."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
