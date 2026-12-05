import { Activity } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function OperationsPage() {
  return (
    <WorkspacePlaceholder
      title="Operations"
      subtitle="Queue workers, dead-letter inspection, and system health."
      icon={<Activity className="h-5 w-5" />}
      emptyTitle="Operational telemetry not connected"
      emptyDescription="BullMQ queue depth, retry metrics, and dead-letter replay controls will appear here once worker services are wired."
    />
  );
}
