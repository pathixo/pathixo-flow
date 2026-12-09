import { PlayCircle } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function ExecutionsPage() {
  return (
    <WorkspacePlaceholder
      title="Executions"
      subtitle="Workflow run history, correlation IDs, and delivery outcomes."
      icon={<PlayCircle className="h-5 w-5" />}
      emptyTitle="No live executions yet"
      emptyDescription="End-to-end workflow execution logs and state transitions will appear here once queue workers are connected."
    />
  );
}
