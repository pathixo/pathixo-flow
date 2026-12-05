import Link from 'next/link';
import { Settings } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';
import { AppearanceCard } from './_components/appearance-card';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage console appearance, workspace configuration, and environment isolation.
        </p>
      </div>

      <AppearanceCard />

      <EmptyState
        icon={<Settings className="h-5 w-5" />}
        title="Workspace configuration pending"
        headingLevel="h2"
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
