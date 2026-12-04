import { Receipt } from 'lucide-react';
import { WorkspacePlaceholder } from '../../_components/workspace-placeholder';

export default function LedgerPage() {
  return (
    <WorkspacePlaceholder
      title="Ledger"
      subtitle="Immutable usage events, rate cards, and client spend attribution."
      icon={<Receipt className="h-5 w-5" />}
      emptyTitle="Financial ledger pending integration"
      emptyDescription="Itemized UsageEvents, versioned RateCards, and quota alerts will appear here once @pathixo/billing-core is wired."
    />
  );
}
