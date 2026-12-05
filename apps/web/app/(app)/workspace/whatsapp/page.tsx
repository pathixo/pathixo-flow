import { MessageSquare } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function WhatsAppPage() {
  return (
    <WorkspacePlaceholder
      title="WhatsApp"
      subtitle="Meta Cloud API templates, opt-in status, and message delivery."
      icon={<MessageSquare className="h-5 w-5" />}
      emptyTitle="WhatsApp service not connected"
      emptyDescription="Approved message templates, webhook health, and outbound dispatches will appear here once whatsapp-automation is wired."
    />
  );
}
