import { Users } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function ContactsPage() {
  return (
    <WorkspacePlaceholder
      title="Contacts"
      subtitle="Client-scoped recipients, consent records, and opt-out status."
      icon={<Users className="h-5 w-5" />}
      emptyTitle="No contacts synced yet"
      emptyDescription="Opted-in leads and suppression records will appear here once lead ingestion is connected."
    />
  );
}
