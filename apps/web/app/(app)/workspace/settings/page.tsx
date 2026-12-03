import Link from 'next/link';
import { Settings } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Workspace configuration, credentials, and environment isolation.
        </p>
      </div>

      <EmptyState
        icon={<Settings className="h-5 w-5" />}
        title="Workspace settings pending"
        description="Client configuration, webhook secrets, and quota thresholds will appear here once @pathixo/configuration is wired."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
