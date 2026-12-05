import Link from 'next/link';
import { Button, EmptyState } from '@pathixo/ui';

export interface WorkspacePlaceholderProps {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  icon: React.ReactNode;
}

export function WorkspacePlaceholder({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  icon,
}: WorkspacePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          {title}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
      </div>

      <EmptyState
        icon={icon}
        title={emptyTitle}
        headingLevel="h2"
        description={emptyDescription}
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
