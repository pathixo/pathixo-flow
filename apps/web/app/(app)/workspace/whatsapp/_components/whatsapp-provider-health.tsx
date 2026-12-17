import Link from 'next/link';
import { AlertCircle, ArrowUpRight, Radio, Settings2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  StatusBadge,
  cn,
} from '@pathixo/ui';
import type { ProviderCheckItem } from '../_data/fixtures';

interface WhatsappProviderHealthProps {
  checks: ProviderCheckItem[];
  remainingSteps: string[];
  onConfigure: () => void;
}

export function WhatsappProviderHealth({
  checks,
  remainingSteps,
  onConfigure,
}: WhatsappProviderHealthProps) {
  return (
    <Card className="shadow-xs h-full flex flex-col justify-between">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
            aria-hidden="true"
          >
            <Radio className="h-4 w-4" />
          </div>
          <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
            Connection &amp; health
          </CardTitle>
        </div>
        <StatusBadge status="warning" label="Not connected" />
      </CardHeader>

      <CardContent className="space-y-3">
        <dl className="divide-y divide-border rounded-md border border-border text-xs">
          {checks.map((check) => (
            <div
              key={check.id}
              className="flex items-center justify-between gap-3 px-3 py-2.5"
            >
              <dt className="text-text-secondary shrink-0">{check.label}</dt>
              <dd
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium text-right truncate',
                  check.state === 'warning'
                    ? 'text-warning'
                    : 'text-text-primary'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 shrink-0 rounded-full',
                    check.state === 'warning' ? 'bg-warning' : 'bg-text-muted'
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{check.statusLabel}</span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="rounded-md border border-warning/30 bg-warning/5 px-3 py-2.5 text-xs">
          <div className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div className="space-y-1 min-w-0">
              <div className="font-medium text-text-primary">
                WhatsApp service not connected ({remainingSteps.length} steps remaining)
              </div>
              <p className="text-text-secondary leading-relaxed">
                Pair Meta Business Account, sender phone ID, server credentials, and webhook callback to activate live delivery.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <Link
            href="/workspace/operations"
            className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-brand transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span>Open operations</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Button variant="outline" size="sm" onClick={onConfigure}>
            <Settings2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Setup checklist</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
