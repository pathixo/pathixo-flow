import { Mail } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function EmailPage() {
  return (
    <WorkspacePlaceholder
      title="Email"
      subtitle="Amazon SES / Resend templates, suppression lists, and delivery logs."
      icon={<Mail className="h-5 w-5" />}
      emptyTitle="Email service not connected"
      emptyDescription="Transactional email templates, bounce/complaint tracking, and send logs will appear here once email-automation is wired."
    />
  );
}
