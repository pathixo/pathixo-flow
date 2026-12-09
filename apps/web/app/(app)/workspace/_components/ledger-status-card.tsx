import Link from 'next/link';
import { ArrowRight, Coins, Receipt } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@pathixo/ui';

export function LedgerStatusCard() {
  return (
    <Card className="shadow-xs flex flex-col justify-between">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
            aria-hidden="true"
          >
            <Coins className="h-4 w-4" />
          </div>
          <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
            Usage &amp; financial ledger
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center justify-center py-6 text-center">
        <div
          className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-brand-subtle text-brand"
          aria-hidden="true"
        >
          <Receipt className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-text-primary">
          Billing and usage will appear here soon
        </p>
        <p className="mt-1 max-w-sm text-xs text-text-secondary">
          Message counts, rate-card pricing, and client spend attribution will be available once @pathixo/billing-core is wired.
        </p>
        <div className="mt-4">
          <Button asChild variant="primary" size="sm">
            <Link href="/workspace/ledger" className="inline-flex items-center gap-1.5">
              <span>View ledger</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
