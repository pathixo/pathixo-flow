'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Copy,
  Database,
  Layers,
  RefreshCw,
  Server,
  Terminal,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Skeleton,
  StatusBadge,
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
  OPERATION_ERRORS_FIXTURE,
  QUEUE_MONITORING_BUCKETS,
  SYSTEM_EVENTS_FIXTURE,
  SYSTEM_HEALTH_CHECKS,
  type HealthCheckState,
} from '@/lib/services/operations';

const HEALTH_STATE_STYLE: Record<
  HealthCheckState,
  { status: 'success' | 'warning' | 'neutral'; labelClass: string }
> = {
  healthy: { status: 'success', labelClass: 'text-success' },
  warning: { status: 'warning', labelClass: 'text-warning' },
  pending: { status: 'neutral', labelClass: 'text-text-secondary' },
};

export function OperationsDashboard() {
  const { toast } = useConsoleToast();
  const [refreshing, setRefreshing] = React.useState(false);
  const [logsOpen, setLogsOpen] = React.useState(false);
  const refreshTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  React.useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    if (refreshTimerRef.current !== null) {
      clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = setTimeout(() => {
      setRefreshing(false);
      refreshTimerRef.current = null;
      toast({
        tone: 'info',
        title: 'Health status refreshed (simulated)',
        description:
          'Simulated worker checks updated. Live monitoring activates after worker deployment.',
      });
    }, 350);
  };

  const handleCopyError = async (detail: string) => {
    try {
      await navigator.clipboard.writeText(detail);
      toast({
        tone: 'success',
        title: 'Error details copied',
        description: 'Diagnostic payload copied to clipboard.',
      });
    } catch {
      toast({
        tone: 'error',
        title: 'Clipboard unavailable',
        description: detail,
      });
    }
  };

  const kpiCards = [
    {
      label: 'System Status (Simulated)',
      value: 'Degraded',
      sublabel: 'Workers & providers pending setup',
      icon: Server,
      iconClass: 'bg-warning-bg text-warning',
    },
    {
      label: 'Active Jobs',
      value: '3',
      sublabel: 'Simulated processing slots',
      icon: Activity,
      iconClass: 'bg-brand-subtle text-brand',
    },
    {
      label: 'Queue Depth',
      value: '12',
      sublabel: 'Pending fixture dispatches',
      icon: Layers,
      iconClass: 'bg-surface-subtle text-text-secondary',
    },
    {
      label: 'Error Rate (24h)',
      value: '0.6%',
      sublabel: '8 fixture runs require triage',
      icon: AlertTriangle,
      iconClass: 'bg-danger-bg text-danger',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
              Operations
            </h1>
            <StatusBadge status="warning" label="Simulated telemetry" />
          </div>
          <p className="text-sm text-text-secondary">
            System health checks, queue monitoring, dead-letter triage, and operational events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLogsOpen(true)}
          >
            <Terminal className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>View Logs</span>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/workspace/executions">View Failed Jobs</Link>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={cn(
                'mr-1.5 h-3.5 w-3.5',
                refreshing && 'animate-spin'
              )}
              aria-hidden="true"
            />
            <span>Refresh Health</span>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <section
        aria-label="Operational summary metrics"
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

      {/* A. System Health Grid + B. Queue Monitoring */}
      <section
        aria-label="Infrastructure health and queue depth"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="shadow-xs lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <Database className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  System health checks
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Status indicators reflect honest local/simulated readiness
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {refreshing ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="divide-y divide-border rounded-md border border-border">
                {SYSTEM_HEALTH_CHECKS.map((item) => {
                  const style = HEALTH_STATE_STYLE[item.state];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-text-primary">
                          {item.label}{' '}
                          <span className="font-normal text-text-secondary">
                            · {item.component}
                          </span>
                        </div>
                        <div className="mt-0.5 text-text-secondary">
                          {item.detail}
                        </div>
                      </div>
                      <StatusBadge
                        status={style.status}
                        label={item.statusLabel}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-xs lg:col-span-5 flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Queue monitoring
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Simulated job distribution (BullMQ pending)
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {QUEUE_MONITORING_BUCKETS.map((bucket) => (
                <div
                  key={bucket.id}
                  className="rounded-md border border-border bg-surface-subtle/50 p-3"
                >
                  <div className="text-xs text-text-secondary">
                    {bucket.label}
                  </div>
                  <div className="mt-1 text-xl font-semibold tabular-nums text-text-primary">
                    {bucket.count.toLocaleString('en-US')}
                  </div>
                  <div className="mt-0.5 text-xs text-text-secondary">
                    {bucket.note}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="text-text-secondary">
                Inspect dead-letter and failed runs
              </span>
              <Link
                href="/workspace/executions"
                className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
              >
                <span>Open executions</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* D. Error Monitoring */}
      <Card className="shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-danger-bg text-danger"
              aria-hidden="true"
            >
              <AlertOctagon className="h-4 w-4" />
            </div>
            <div>
              <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                Error monitoring &amp; triage
              </CardTitle>
              <p className="mt-0.5 text-xs text-text-secondary">
                Categorized fixture failures with related execution links
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-2.5">
          {OPERATION_ERRORS_FIXTURE.map((err) => (
            <div
              key={err.id}
              className="flex flex-col gap-3 rounded-md border border-border bg-surface-subtle/40 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="destructive">{err.category}</Badge>
                  <span className="font-mono text-text-secondary">
                    {err.frequency24h}x in 24h
                  </span>
                  <span className="text-text-secondary">
                    Last: {formatConsoleTimestamp(err.lastOccurredAt, true)}
                  </span>
                </div>
                <div className="font-mono font-medium text-text-primary">
                  {err.message}
                </div>
                <div className="text-text-secondary">
                  Related execution:{' '}
                  <Link
                    href="/workspace/executions"
                    className="font-mono text-brand hover:underline"
                  >
                    {err.relatedExecutionId}
                  </Link>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => handleCopyError(err.diagnosticDetail)}
              >
                <Copy className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Error Details</span>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* C. Recent System Events */}
      <Card className="shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
              aria-hidden="true"
            >
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                Recent system events
              </CardTitle>
              <p className="mt-0.5 text-xs text-text-secondary">
                Structured event feed (fixture preview)
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event ID</TableHead>
                <TableHead>Event Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SYSTEM_EVENTS_FIXTURE.map((evt) => (
                <TableRow key={evt.id}>
                  <TableCell className="font-mono text-xs text-text-primary whitespace-nowrap">
                    {evt.id}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-text-primary whitespace-nowrap">
                    {evt.eventType}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        evt.severity === 'Error'
                          ? 'destructive'
                          : evt.severity === 'Warning'
                            ? 'warning'
                            : 'default'
                      }
                    >
                      {evt.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-text-secondary">
                    {evt.description}
                  </TableCell>
                  <TableCell className="text-right text-xs text-text-secondary whitespace-nowrap">
                    {formatConsoleTimestamp(evt.timestamp, true)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Logs Modal */}
      <Dialog open={logsOpen} onOpenChange={setLogsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Structured runtime logs (simulated)</DialogTitle>
            <DialogDescription>
              Preview of correlated JSON log output pending worker observability integration.
            </DialogDescription>
          </DialogHeader>

          <pre className="max-h-80 overflow-auto rounded-md border border-border bg-surface-subtle p-3 font-mono text-xs text-text-primary">
            {JSON.stringify(
              SYSTEM_EVENTS_FIXTURE.map((evt) => ({
                level: evt.severity.toLowerCase(),
                eventId: evt.id,
                type: evt.eventType,
                timestamp: evt.timestamp,
                message: evt.description,
                simulated: true,
              })),
              null,
              2
            )}
          </pre>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLogsOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
