import { GitBranch } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function WorkflowsPage() {
  return (
    <WorkspacePlaceholder
      title="Workflows"
      subtitle="Automation definitions and execution pipelines."
      icon={<GitBranch className="h-5 w-5" />}
      emptyTitle="No workflows configured yet"
      emptyDescription="Workflow definitions and trigger rules will appear here once the automation engine is connected."
    />
  );
}
