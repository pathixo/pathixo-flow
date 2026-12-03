import Link from 'next/link';
import { Activity } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';

export default function OperationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          Operations
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Queue workers, dead-letter inspection, and system health.
        </p>
      </div>

      <EmptyState
        icon={<Activity className="h-5 w-5" />}
        title="Operational telemetry not connected"
        description="BullMQ queue depth, retry metrics, and dead-letter replay controls will appear here once worker services are wired."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
