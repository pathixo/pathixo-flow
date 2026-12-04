import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  Coins,
  Database,
  Layers,
  ListChecks,
  Mail,
  MessageCircle,
  Radio,
  Receipt,
  Zap,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@pathixo/ui';
import {
  CHANNEL_STATUS,
  OVERVIEW_STATS,
  RECENT_EXECUTIONS,
  formatDurationMs,
  formatExecutionTime,
} from './_data/fixtures';

const STAT_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    strokeClass: string;
    points: string;
    deltaPositive?: boolean;
  }
> = {
  executions: {
    icon: Zap,
    iconBg: 'bg-brand-subtle text-brand',
    strokeClass: 'text-brand',
    points: '0,18 10,16 18,12 28,14 38,6 48,4',
    deltaPositive: true,
  },
  'success-rate': {
    icon: CheckCircle2,
    iconBg: 'bg-success-bg text-success',
    strokeClass: 'text-success',
    points: '0,18 12,17 22,13 32,14 40,8 48,5',
  },
  'queue-depth': {
    icon: Layers,
    iconBg: 'bg-surface-subtle text-text-secondary',
    strokeClass: 'text-text-secondary',
    points: '0,15 10,13 20,16 30,11 40,12 48,8',
  },
  failures: {
    icon: AlertTriangle,
    iconBg: 'bg-danger-bg text-danger',
    strokeClass: 'text-danger',
    points: '0,14 10,16 20,11 30,14 40,8 48,12',
  },
};

export default function WorkspaceOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Page Title & Fixture Indicator */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            Overview
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Workspace summary using typed local fixtures. Live provider data will appear once backend services are connected.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text-primary shadow-xs">
          <Database className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          <span>Fixture Data</span>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <section
        aria-label="Summary metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {OVERVIEW_STATS.map((stat) => {
          const meta = STAT_META[stat.id] ?? STAT_META.executions!;
          const Icon = meta.icon;
          return (
            <Card key={stat.id} className="shadow-xs">
              <CardContent className="p-4 pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                        meta.iconBg
                      )}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-xs font-medium text-text-secondary truncate">
                        {stat.label}
                      </h2>
                      <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
                        {stat.value}
                      </div>
                      {stat.delta && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
                          {meta.deltaPositive && (
                            <ArrowUp
                              className="h-3 w-3 shrink-0 text-success"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{stat.delta}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <svg
                    viewBox="0 0 48 22"
                    className={cn('mt-4 h-6 w-12 shrink-0 fill-none', meta.strokeClass)}
                    aria-hidden="true"
                  >
                    <polyline
                      points={meta.points}
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Channel Health + Usage & Financial Ledger */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <Radio className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Channel health
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  2 providers configured (fixture)
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {CHANNEL_STATUS.map((channel) => {
              const isWhatsApp = channel.id === 'whatsapp';
              return (
                <div
                  key={channel.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border',
                        isWhatsApp
                          ? 'bg-success-bg text-success'
                          : 'bg-surface-subtle text-text-secondary'
                      )}
                      aria-hidden="true"
                    >
                      {isWhatsApp ? (
                        <MessageCircle className="h-4 w-4" />
                      ) : (
                        <Mail className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-text-primary">
                        {channel.name}
                      </div>
                      <div className="text-xs text-text-secondary truncate">
                        {channel.provider}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant="warning">{channel.status}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{channel.lastEvent}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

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
      </section>

      {/* Recent Executions Table */}
      <Card className="shadow-xs">
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
              aria-hidden="true"
            >
              <ListChecks className="h-4 w-4" />
            </div>
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Recent executions (fixture)
            </CardTitle>
          </div>
          <Link
            href="/workspace/operations"
            className="text-xs font-medium text-brand hover:text-brand-hover hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workflow</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Correlation ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {RECENT_EXECUTIONS.map((row) => {
                const isWhatsApp = row.channel === 'WhatsApp';
                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium text-text-primary">
                      {row.workflow}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-xs font-medium text-text-primary">
                        {isWhatsApp ? (
                          <MessageCircle
                            className="h-3.5 w-3.5 text-success"
                            aria-hidden="true"
                          />
                        ) : (
                          <Mail
                            className="h-3.5 w-3.5 text-text-secondary"
                            aria-hidden="true"
                          />
                        )}
                        <span>{row.channel}</span>
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-text-secondary">
                      {row.correlationId}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          row.status === 'Succeeded'
                            ? 'success'
                            : row.status === 'Failed'
                              ? 'destructive'
                              : 'warning'
                        }
                      >
                        {row.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums text-text-secondary">
                      {formatDurationMs(row.durationMs)}
                    </TableCell>
                    <TableCell className="text-right text-xs text-text-secondary">
                      <time dateTime={row.executedAt}>
                        {formatExecutionTime(row.executedAt)}
                      </time>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
