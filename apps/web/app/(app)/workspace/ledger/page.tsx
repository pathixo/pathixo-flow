import Link from 'next/link';
import { Receipt } from 'lucide-react';
import { Button, EmptyState } from '@pathixo/ui';

export default function LedgerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          Ledger
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Immutable usage events, rate cards, and client spend attribution.
        </p>
      </div>

      <EmptyState
        icon={<Receipt className="h-5 w-5" />}
        title="Financial ledger pending integration"
        description="Itemized UsageEvents, versioned RateCards, and quota alerts will appear here once @pathixo/billing-core is wired."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace">Back to Overview</Link>
          </Button>
        }
      />
    </div>
  );
}
