import Link from 'next/link';
import { ArrowRight, Users } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@pathixo/ui';
import type { WhatsappContactsSummary } from '../_data/fixtures';

interface WhatsappContactsCardProps {
  summary: WhatsappContactsSummary;
  showFixtures: boolean;
}

export function WhatsappContactsCard({
  summary,
  showFixtures,
}: WhatsappContactsCardProps) {
  const safeTotal = Math.max(1, summary.total);
  const optedInPct = Math.round((summary.optedIn / safeTotal) * 100);
  const pendingPct = Math.round((summary.pending / safeTotal) * 100);
  const optedOutPct = Math.max(0, 100 - optedInPct - pendingPct);

  const metrics = [
    {
      label: 'Total contacts',
      value: showFixtures ? summary.total.toLocaleString('en-US') : '—',
      dotClass: 'bg-text-secondary',
    },
    {
      label: 'Opted-in',
      value: showFixtures ? summary.optedIn.toLocaleString('en-US') : '—',
      dotClass: 'bg-success',
    },
    {
      label: 'Opted-out (STOP)',
      value: showFixtures ? summary.optedOut.toLocaleString('en-US') : '—',
      dotClass: 'bg-danger',
    },
    {
      label: 'Pending / Unknown',
      value: showFixtures ? summary.pending.toLocaleString('en-US') : '—',
      dotClass: 'bg-warning',
    },
  ];

  return (
    <Card className="shadow-xs flex flex-col justify-between">
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 pb-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
            aria-hidden="true"
          >
            <Users className="h-4 w-4" />
          </div>
          <div>
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Opt-in &amp; contacts
            </CardTitle>
            <p className="mt-0.5 text-xs text-text-secondary">
              {showFixtures
                ? 'Consent & STOP suppression breakdown (fixture)'
                : 'No live contacts synced yet'}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
          {metrics.map((item) => (
            <div
              key={item.label}
              className="rounded-md border border-border bg-surface-subtle/50 px-3 py-2"
            >
              <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${item.dotClass}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </div>
              <div className="mt-1 text-lg font-semibold tabular-nums text-text-primary">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Consent coverage</span>
            <span className="tabular-nums font-medium text-text-primary">
              {showFixtures ? `${optedInPct}% opted in` : '—'}
            </span>
          </div>
          <div
            className="flex h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
            aria-hidden="true"
          >
            {showFixtures && (
              <>
                <div
                  className="bg-success"
                  style={{ width: `${optedInPct}%` }}
                />
                <div
                  className="bg-warning"
                  style={{ width: `${pendingPct}%` }}
                />
                <div
                  className="bg-danger"
                  style={{ width: `${optedOutPct}%` }}
                />
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-text-secondary">
            Opt-out keywords honored pre-dispatch
          </span>
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace/contacts" className="inline-flex items-center gap-1.5">
              <span>Manage contacts</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
