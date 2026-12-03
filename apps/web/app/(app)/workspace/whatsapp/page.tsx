import Link from 'next/link';
import { MessageSquare } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';

export default function WhatsAppPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          WhatsApp
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Meta Cloud API templates, opt-in status, and message delivery.
        </p>
      </div>

      <EmptyState
        icon={<MessageSquare className="h-5 w-5" />}
        title="WhatsApp service not connected"
        description="Approved message templates, webhook health, and outbound dispatches will appear here once whatsapp-automation is wired."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
