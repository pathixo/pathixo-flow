import Link from 'next/link';
import { GitBranch } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';

export default function WorkflowsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          Workflows
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Automation definitions and execution pipelines.
        </p>
      </div>

      <EmptyState
        icon={<GitBranch className="h-5 w-5" />}
        title="No workflows configured yet"
        description="Workflow definitions and trigger rules will appear here once the automation engine is connected."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
