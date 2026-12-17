'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Database,
  Download,
  Eye,
  Mail,
  MessageCircle,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Zap,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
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
  EXECUTION_TREND_SERIES,
  SEEDED_EXECUTIONS,
  executionService,
  formatExecutionDuration,
  type ExecutionDateFilter,
  type ExecutionItem,
  type ExecutionStatus,
} from '@/lib/services/executions';
import { ExecutionsAnalytics } from './executions-analytics';
import { ExecutionDetailDialog } from './execution-detail-dialog';

type StatusFilter = 'All' | ExecutionStatus;
type ChannelFilter = 'All' | 'WhatsApp' | 'Email';

const STATUS_TABS: StatusFilter[] = [
  'All',
  'Successful',
  'Failed',
  'Queued',
  'Processing',
];

const DATE_OPTIONS: { value: ExecutionDateFilter; label: string }[] = [
  { value: 'all', label: 'All dates (Dec 9 snapshot)' },
  { value: '24h', label: 'Last 24h (Dec 9)' },
  { value: '7d', label: 'Last 7 days (to Dec 9)' },
  { value: '30d', label: 'Last 30 days (to Dec 9)' },
];

const SNAPSHOT_REFERENCE_MS = Date.parse('2026-12-09T10:00:00Z');
const WINDOW_DURATION_MS: Record<Exclude<ExecutionDateFilter, 'all'>, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

function isWithinSnapshotWindow(
  startedAtIso: string,
  window: Exclude<ExecutionDateFilter, 'all'>,
  referenceMs: number
): boolean {
  const startedMs = Date.parse(startedAtIso);
  if (Number.isNaN(startedMs)) return false;
  return referenceMs - startedMs <= WINDOW_DURATION_MS[window];
}

const STATUS_BADGE_VARIANT: Record<
  ExecutionStatus,
  'success' | 'destructive' | 'warning' | 'brand'
> = {
  Successful: 'success',
  Failed: 'destructive',
  Queued: 'warning',
  Processing: 'brand',
};

const PAGE_SIZE = 5;

export function ExecutionsDashboard() {
  const searchParams = useSearchParams();
  const initialWorkflow = searchParams.get('workflow') ?? 'All';
  const { toast } = useConsoleToast();

  const [executions, setExecutions] =
    React.useState<ExecutionItem[]>(SEEDED_EXECUTIONS);
  const [mounted, setMounted] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('All');
  const [dateFilter, setDateFilter] =
    React.useState<ExecutionDateFilter>('all');
  const [workflowFilter, setWorkflowFilter] =
    React.useState<string>(initialWorkflow);
  const [channelFilter, setChannelFilter] =
    React.useState<ChannelFilter>('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const refreshTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  React.useEffect(() => {
    setExecutions(executionService.load());
    setMounted(true);
    return () => {
      if (refreshTimerRef.current !== null) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    setWorkflowFilter(initialWorkflow);
  }, [initialWorkflow]);

  React.useEffect(() => {
    setPage(1);
  }, [statusFilter, dateFilter, workflowFilter, channelFilter, searchQuery]);

  const referenceNowMs = React.useMemo(() => {
    const latestRunMs = executions.reduce((maxMs, item) => {
      const ts = Date.parse(item.startedAt);
      return Number.isNaN(ts) ? maxMs : Math.max(maxMs, ts);
    }, SNAPSHOT_REFERENCE_MS);
    return Math.max(SNAPSHOT_REFERENCE_MS, latestRunMs);
  }, [executions]);

  const workflowOptions = React.useMemo(() => {
    const names = Array.from(new Set(executions.map((e) => e.workflowName)));
    return ['All', ...names];
  }, [executions]);

  const filteredExecutions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return executions.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (
        dateFilter !== 'all' &&
        !isWithinSnapshotWindow(item.startedAt, dateFilter, referenceNowMs)
      ) {
        return false;
      }
      if (
        workflowFilter !== 'All' &&
        item.workflowName !== workflowFilter
      ) {
        return false;
      }
      if (channelFilter !== 'All' && item.channel !== channelFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.id.toLowerCase().includes(query) ||
        item.workflowName.toLowerCase().includes(query) ||
        item.correlationId.toLowerCase().includes(query) ||
        item.contactName.toLowerCase().includes(query)
      );
    });
  }, [
    executions,
    statusFilter,
    dateFilter,
    workflowFilter,
    channelFilter,
    searchQuery,
    referenceNowMs,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredExecutions.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredExecutions.slice(
    pageStart,
    pageStart + PAGE_SIZE
  );

  const selectedExecution =
    selectedId !== null
      ? executions.find((item) => item.id === selectedId) ?? null
      : null;

  const execs24h = executions.filter((e) =>
    isWithinSnapshotWindow(e.startedAt, '24h', referenceNowMs)
  ).length;
  const successCount = executions.filter(
    (e) => e.status === 'Successful'
  ).length;
  const failedCount = executions.filter((e) => e.status === 'Failed').length;
  const queueCount = executions.filter(
    (e) => e.status === 'Queued' || e.status === 'Processing'
  ).length;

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
        title: 'Executions refreshed (fixture)',
        description: 'Synced simulated execution snapshot.',
      });
    }, 350);
  };

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast({
        tone: 'success',
        title: 'Execution ID copied',
        description: `${id} copied to clipboard.`,
      });
    } catch {
      toast({
        tone: 'error',
        title: 'Clipboard unavailable',
        description: `Copy failed — ID is ${id}.`,
      });
    }
  };

  const handleRetrySimulated = (item: ExecutionItem) => {
    setExecutions((prev) => executionService.simulateRetry(prev, item.id));
    toast({
      tone: 'info',
      title: 'Retry queued (Simulated)',
      description: `Simulated frontend retry added for ${item.id}. Connect queue workers for live replay.`,
    });
  };

  const handleExportCsv = () => {
    executionService.exportCsv(filteredExecutions);
    toast({
      tone: 'success',
      title: 'CSV exported',
      description: `Downloaded ${filteredExecutions.length} execution rows (fixture).`,
    });
  };

  const handleExportLogs = (item: ExecutionItem) => {
    executionService.exportSingleLog(item);
    toast({
      tone: 'success',
      title: 'Execution log downloaded',
      description: `Saved ${item.id}-log-fixture.json.`,
    });
  };

  const kpiCards = [
    {
      label: 'Total Executions (24h)',
      value: execs24h,
      sublabel: '24h window (Dec 9, 2026 ref)',
      icon: Zap,
      iconClass: 'bg-brand-subtle text-brand',
    },
    {
      label: 'Successful',
      value: successCount,
      sublabel: 'Completed cleanly',
      icon: CheckCircle2,
      iconClass: 'bg-success-bg text-success',
    },
    {
      label: 'Failed',
      value: failedCount,
      sublabel: 'Requires inspection',
      icon: AlertTriangle,
      iconClass: 'bg-danger-bg text-danger',
    },
    {
      label: 'Queued / Processing',
      value: queueCount,
      sublabel: 'Awaiting worker completion',
      icon: Clock,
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
              Executions
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-text-primary shadow-xs">
              <Database className="h-3 w-3 text-brand" aria-hidden="true" />
              <span>Fixture / Simulated</span>
            </span>
          </div>
          <p className="text-sm text-text-secondary">
            Monitor automation runs, delivery outcomes and execution history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setExecutions(executionService.reset());
              toast({
                tone: 'info',
                title: 'Demo executions reset',
                description: 'Restored initial seeded execution runs.',
              });
            }}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
          <Button
            variant="outline"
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
            <span>Refresh</span>
          </Button>
          <Button variant="primary" size="sm" onClick={handleExportCsv}>
            <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <section
        aria-label="Execution summary statistics"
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

      {/* Analytics */}
      <ExecutionsAnalytics
        executions={executions}
        trendPoints={EXECUTION_TREND_SERIES}
      />

      {/* Execution History Table */}
      <Card className="shadow-xs">
        <CardHeader className="space-y-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <PlayCircle className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Execution history
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Select a run to inspect step traces, trigger payloads, and simulated retries.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative block w-full sm:w-52">
                <span className="sr-only">Search executions</span>
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, workflow, contact..."
                  className="h-8 w-full rounded-md border border-border bg-surface-subtle pl-8 pr-3 text-xs text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                />
              </label>

              <select
                aria-label="Filter by workflow"
                value={workflowFilter}
                onChange={(e) => setWorkflowFilter(e.target.value)}
                className="h-8 cursor-pointer rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {workflowOptions.map((name) => (
                  <option key={name} value={name}>
                    {name === 'All' ? 'All workflows' : name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by channel"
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

              <select
                aria-label="Filter by date range"
                value={dateFilter}
                onChange={(e) =>
                  setDateFilter(e.target.value as ExecutionDateFilter)
                }
                className="h-8 cursor-pointer rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {DATE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter executions by status"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5 w-fit"
          >
            {STATUS_TABS.map((status) => {
              const selected = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    'cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    selected
                      ? 'bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent>
          {!mounted || refreshing ? (
            <div className="space-y-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : paginatedRows.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No matching executions"
              headingLevel="h3"
              description="Try adjusting your workflow, channel, status, or date filters."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStatusFilter('All');
                    setDateFilter('all');
                    setWorkflowFilter('All');
                    setChannelFilter('All');
                    setSearchQuery('');
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Execution ID</TableHead>
                    <TableHead>Workflow</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Trigger</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Started At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRows.map((row) => {
                    const isWhatsApp = row.channel === 'WhatsApp';
                    return (
                      <TableRow key={row.id}>
                        <TableCell className="font-mono text-xs text-text-primary whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedId(row.id)}
                            className="cursor-pointer hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                          >
                            {row.id}
                          </button>
                        </TableCell>
                        <TableCell className="font-medium text-text-primary">
                          <div>{row.workflowName}</div>
                          <div className="font-mono text-xs text-text-secondary">
                            {row.correlationId}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-xs font-medium text-text-primary whitespace-nowrap">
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
                        <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                          {row.triggerType}
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_BADGE_VARIANT[row.status]}>
                            {row.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs tabular-nums text-text-secondary whitespace-nowrap">
                          {formatExecutionDuration(row.durationMs)}
                        </TableCell>
                        <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                          {formatConsoleTimestamp(row.startedAt, true)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedId(row.id)}
                              aria-label={`View details for ${row.id}`}
                              title="View details"
                              className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopyId(row.id)}
                              aria-label={`Copy ID ${row.id}`}
                              title="Copy Execution ID"
                              className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRetrySimulated(row)}
                              aria-label={`Retry ${row.id} (simulated)`}
                              title="Retry (Simulated)"
                              className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                            >
                              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-text-secondary">
                <span className="tabular-nums">
                  Showing {pageStart + 1}–
                  {Math.min(pageStart + PAGE_SIZE, filteredExecutions.length)}{' '}
                  of {filteredExecutions.length} runs
                </span>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={safePage <= 1}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="ml-1">Prev</span>
                  </Button>
                  <span className="font-mono text-xs tabular-nums text-text-primary px-1">
                    {safePage} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={safePage >= totalPages}
                  >
                    <span className="mr-1">Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ExecutionDetailDialog
        execution={selectedExecution}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        onRetrySimulated={handleRetrySimulated}
        onCopyId={handleCopyId}
        onExportLogs={handleExportLogs}
      />
    </div>
  );
}
