import Link from 'next/link';
import { Mail } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';

export default function EmailPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          Email
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Amazon SES / Resend templates, suppression lists, and delivery logs.
        </p>
      </div>

      <EmptyState
        icon={<Mail className="h-5 w-5" />}
        title="Email service not connected"
        description="Transactional email templates, bounce/complaint tracking, and send logs will appear here once email-automation is wired."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
