'use client';

import * as React from 'react';
import {
  BarChart3,
  Coins,
  Database,
  Download,
  Info,
  Mail,
  MessageCircle,
  Receipt,
  Search,
  Wallet,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@pathixo/ui';
import { useConsoleToast } from '../../../_components/console-toast';
import { formatConsoleTimestamp } from '@/lib/services/demo-storage';
import {
  BILLING_OVERVIEW_FIXTURE,
  DAILY_USAGE_BY_RANGE,
  LEDGER_TRANSACTIONS_FIXTURE,
  ledgerService,
  type LedgerChannel,
  type LedgerRange,
} from '@/lib/services/ledger';

type ChannelFilter = 'All' | LedgerChannel;

const RANGE_OPTIONS: { value: LedgerRange; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

const AGE_RANK: Record<LedgerRange, number> = {
  '7d': 1,
  '30d': 2,
  '90d': 3,
};

export function LedgerDashboard() {
  const { toast } = useConsoleToast();
  const [range, setRange] = React.useState<LedgerRange>('30d');
  const [channelFilter, setChannelFilter] =
    React.useState<ChannelFilter>('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  const series = DAILY_USAGE_BY_RANGE[range];
  const activePoint =
    activeIndex !== null ? series[activeIndex] ?? null : null;

  React.useEffect(() => {
    setActiveIndex(null);
  }, [range]);

  const totalWa = series.reduce((sum, p) => sum + p.whatsappCount, 0);
  const totalEm = series.reduce((sum, p) => sum + p.emailCount, 0);
  const totalUsage = totalWa + totalEm;
  const totalEstimatedCost = series.reduce(
    (sum, p) => sum + p.estimatedCostUsd,
    0
  );

  const rawMax = Math.max(
    1,
    ...series.map((p) => p.whatsappCount + p.emailCount)
  );
  const maxBar = Math.ceil(rawMax / 500) * 500;
  const yTicks = [maxBar, Math.round(maxBar / 2), 0];

  const filteredTxns = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return LEDGER_TRANSACTIONS_FIXTURE.filter((txn) => {
      if (AGE_RANK[txn.ageBucket] > AGE_RANK[range]) return false;
      if (channelFilter !== 'All' && txn.channel !== channelFilter) return false;
      if (!query) return true;
      return (
        txn.id.toLowerCase().includes(query) ||
        txn.serviceProvider.toLowerCase().includes(query) ||
        txn.usageType.toLowerCase().includes(query)
      );
    });
  }, [range, channelFilter, searchQuery]);

  const waQuotaPct = Math.min(
    100,
    Math.round(
      (BILLING_OVERVIEW_FIXTURE.whatsappUsedDemo /
        BILLING_OVERVIEW_FIXTURE.whatsappIncludedQuota) *
        100
    )
  );
  const emQuotaPct = Math.min(
    100,
    Math.round(
      (BILLING_OVERVIEW_FIXTURE.emailUsedDemo /
        BILLING_OVERVIEW_FIXTURE.emailIncludedQuota) *
        100
    )
  );
  const budgetPct = Math.min(
    100,
    Math.round(
      (BILLING_OVERVIEW_FIXTURE.estimatedSpendUsd /
        BILLING_OVERVIEW_FIXTURE.monthlyBudgetCapUsd) *
        100
    )
  );

  const kpiCards = [
    {
      label: 'Total Usage (Estimated)',
      value: totalUsage.toLocaleString('en-US'),
      sublabel: `Across WhatsApp & Email (${range})`,
      icon: BarChart3,
      iconClass: 'bg-brand-subtle text-brand',
    },
    {
      label: 'WhatsApp Messages',
      value: totalWa.toLocaleString('en-US'),
      sublabel: 'Demo utility/auth events',
      icon: MessageCircle,
      iconClass: 'bg-success-bg text-success',
    },
    {
      label: 'Email Consumption',
      value: totalEm.toLocaleString('en-US'),
      sublabel: 'Planned SES / Resend preview',
      icon: Mail,
      iconClass: 'bg-surface-subtle text-text-secondary',
    },
    {
      label: 'Estimated Total Cost',
      value: `$${totalEstimatedCost.toFixed(2)}`,
      sublabel: 'Demo estimate (not actual invoice)',
      icon: Coins,
      iconClass: 'bg-warning-bg text-warning',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
              Ledger &amp; Usage
            </h1>
            <Badge variant="warning">Demo / Estimated</Badge>
          </div>
          <p className="text-sm text-text-secondary">
            Monitor consumption, operational costs and financial activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Ledger date range"
            className="inline-flex h-8 items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5"
          >
            {RANGE_OPTIONS.map((opt) => {
              const selected = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRange(opt.value)}
                  className={cn(
                    'cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    selected
                      ? 'bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              ledgerService.exportCsv(filteredTxns);
              toast({
                tone: 'success',
                title: 'Ledger CSV exported',
                description: `Downloaded ${filteredTxns.length} estimated ledger rows.`,
              });
            }}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Billing Disclaimer Banner */}
      <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs shadow-xs">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <p className="text-text-secondary">
          <span className="font-semibold text-text-primary">
            Estimated demo figures only:
          </span>{' '}
          Unit prices and consumption totals are parameterized fixtures pending integration of{' '}
          <span className="font-mono text-text-primary">@pathixo/billing-core</span>{' '}
          rate cards and immutable UsageEvents. None of the amounts below represent live billed charges.
        </p>
      </div>

      {/* KPI Cards */}
      <section
        aria-label="Usage and estimated cost summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="shadow-xs">
              <CardContent className="p-4 pt-4">
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                      card.iconClass
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xs font-medium text-text-secondary">
                      {card.label}
                    </h2>
                    <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
                      {card.value}
                    </div>
                    <p className="mt-1 text-xs text-text-secondary truncate">
                      {card.sublabel}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Usage Chart + Billing Overview */}
      <section
        aria-label="Usage analytics and billing overview"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="shadow-xs lg:col-span-7 flex flex-col justify-between">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <Database className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Consumption overview (WhatsApp vs. Email)
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Parameterized fixture consumption ({range})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                <span>WhatsApp</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
                <span>Email</span>
              </span>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div
              aria-live="polite"
              aria-atomic="true"
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-subtle bg-surface-subtle px-3 py-1.5 text-xs"
            >
              {activePoint ? (
                <>
                  <span className="font-mono font-medium text-text-primary">
                    {activePoint.dateLabel}
                  </span>
                  <span className="tabular-nums text-text-secondary">
                    WhatsApp:{' '}
                    <span className="font-medium text-success">
                      {activePoint.whatsappCount.toLocaleString('en-US')}
                    </span>{' '}
                    · Email:{' '}
                    <span className="font-medium text-brand">
                      {activePoint.emailCount.toLocaleString('en-US')}
                    </span>{' '}
                    · Est. Cost:{' '}
                    <span className="font-medium text-text-primary">
                      ${activePoint.estimatedCostUsd.toFixed(2)}
                    </span>
                  </span>
                </>
              ) : (
                <span className="text-text-secondary">
                  Hover or focus a bar to inspect channel breakdown and estimated spend.
                </span>
              )}
            </div>

            <div
              role="group"
              aria-label="Consumption chart"
              className="flex items-stretch gap-3 pt-1"
            >
              <div
                aria-hidden="true"
                className="flex h-36 shrink-0 flex-col justify-between pb-6 text-right font-mono text-xs tabular-nums text-text-secondary"
              >
                {yTicks.map((tick) => (
                  <span key={tick}>{tick.toLocaleString('en-US')}</span>
                ))}
              </div>

              <div className="relative min-w-0 flex-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between"
                >
                  <div className="border-b border-dashed border-border-subtle" />
                  <div className="border-b border-dashed border-border-subtle" />
                  <div className="border-b border-border" />
                </div>

                <div
                  className="relative grid h-36 items-end gap-1 pb-6 sm:gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
                  }}
                >
                  {series.map((pt, index) => {
                    const total = pt.whatsappCount + pt.emailCount;
                    const heightPct = Math.max(
                      6,
                      Math.round((total / maxBar) * 100)
                    );
                    const emailPct =
                      pt.emailCount > 0
                        ? Math.max(8, Math.round((pt.emailCount / total) * 100))
                        : 0;
                    const selected = activeIndex === index;
                    const showLabel = series.length <= 7 || index % 2 === 0;

                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(index)}
                        onMouseLeave={() => setActiveIndex(null)}
                        onFocus={() => setActiveIndex(index)}
                        onBlur={() => setActiveIndex(null)}
                        aria-label={`${pt.dateLabel}: ${pt.whatsappCount} WhatsApp, ${pt.emailCount} Email, est $${pt.estimatedCostUsd.toFixed(2)}`}
                        className={cn(
                          'group relative flex h-full cursor-pointer flex-col items-center justify-end rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                          selected
                            ? 'bg-surface-subtle'
                            : 'hover:bg-surface-subtle/50'
                        )}
                      >
                        <div
                          className="flex w-3 flex-col justify-end overflow-hidden rounded-t-sm transition-all sm:w-4"
                          style={{ height: `${heightPct}%` }}
                        >
                          {emailPct > 0 && (
                            <div
                              className="w-full bg-brand"
                              style={{ height: `${emailPct}%` }}
                            />
                          )}
                          <div className="w-full flex-1 bg-success/85 group-hover:bg-success" />
                        </div>
                        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-xs text-text-secondary hidden sm:inline">
                          {showLabel ? pt.dateLabel : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billing Overview & Quota Progress */}
        <Card className="shadow-xs lg:col-span-5 flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                  aria-hidden="true"
                >
                  <Wallet className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                    Billing overview
                  </CardTitle>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {BILLING_OVERVIEW_FIXTURE.periodLabel}
                  </p>
                </div>
              </div>
              <Badge variant="secondary">Demo Cap</Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">
                  WhatsApp monthly quota
                </span>
                <span className="font-mono tabular-nums text-text-primary">
                  {BILLING_OVERVIEW_FIXTURE.whatsappUsedDemo.toLocaleString('en-US')}{' '}
                  / {BILLING_OVERVIEW_FIXTURE.whatsappIncludedQuota.toLocaleString('en-US')}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full bg-success"
                  style={{ width: `${waQuotaPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Email monthly quota</span>
                <span className="font-mono tabular-nums text-text-primary">
                  {BILLING_OVERVIEW_FIXTURE.emailUsedDemo.toLocaleString('en-US')}{' '}
                  / {BILLING_OVERVIEW_FIXTURE.emailIncludedQuota.toLocaleString('en-US')}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full bg-brand"
                  style={{ width: `${emQuotaPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">
                  Estimated monthly budget cap
                </span>
                <span className="font-mono tabular-nums font-medium text-text-primary">
                  ${BILLING_OVERVIEW_FIXTURE.estimatedSpendUsd.toFixed(2)} / $
                  {BILLING_OVERVIEW_FIXTURE.monthlyBudgetCapUsd.toFixed(0)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full bg-warning"
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
              <div className="rounded-md border border-border bg-surface-subtle/50 p-2.5">
                <div className="text-text-secondary">Meta Cloud (Est.)</div>
                <div className="mt-0.5 text-sm font-semibold font-mono text-text-primary">
                  $697.12
                </div>
              </div>
              <div className="rounded-md border border-border bg-surface-subtle/50 p-2.5">
                <div className="text-text-secondary">SES / Resend (Est.)</div>
                <div className="mt-0.5 text-sm font-semibold font-mono text-text-primary">
                  $13.89
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Financial Ledger Table */}
      <Card className="shadow-xs">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
              aria-hidden="true"
            >
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                Estimated ledger entries
              </CardTitle>
              <p className="mt-0.5 text-xs text-text-secondary">
                Sample usage attribution ledger rows (pending billing-core rate card resolution).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative block w-full sm:w-52">
              <span className="sr-only">Search transactions</span>
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search txn ID, provider..."
                className="h-8 w-full rounded-md border border-border bg-surface-subtle pl-8 pr-3 text-xs text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </label>

            <select
              aria-label="Filter transactions by channel"
              value={channelFilter}
              onChange={(e) =>
                setChannelFilter(e.target.value as ChannelFilter)
              }
              className="h-8 cursor-pointer rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <option value="All">All channels</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Email">Email</option>
            </select>
          </div>
        </CardHeader>

        <CardContent>
          {filteredTxns.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-5 w-5" />}
              title="No matching ledger entries"
              headingLevel="h3"
              description="Try expanding the date window or clearing the channel filter."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setChannelFilter('All');
                    setSearchQuery('');
                    setRange('90d');
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Service / Provider</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Usage Type</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Est. Unit Cost</TableHead>
                  <TableHead className="text-right">Est. Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTxns.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="font-mono text-xs text-text-primary whitespace-nowrap">
                      {txn.id}
                    </TableCell>
                    <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                      {formatConsoleTimestamp(txn.dateIso, true)}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-text-primary whitespace-nowrap">
                      {txn.serviceProvider}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{txn.channel}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                      {txn.usageType}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums text-text-primary">
                      {txn.quantity.toLocaleString('en-US')}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums text-text-secondary">
                      ${txn.estimatedUnitCostUsd.toFixed(4)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums font-medium text-text-primary">
                      ${txn.estimatedTotalUsd.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          txn.status === 'Demo / Estimated'
                            ? 'secondary'
                            : 'warning'
                        }
                      >
                        {txn.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
