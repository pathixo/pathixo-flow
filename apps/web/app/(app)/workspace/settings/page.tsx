import { Settings } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function SettingsPage() {
  return (
    <WorkspacePlaceholder
      title="Settings"
      subtitle="Workspace configuration, credentials, and environment isolation."
      icon={<Settings className="h-5 w-5" />}
      emptyTitle="Workspace settings pending"
      emptyDescription="Client configuration, webhook secrets, and quota thresholds will appear here once @pathixo/configuration is wired."
    />
  );
}
