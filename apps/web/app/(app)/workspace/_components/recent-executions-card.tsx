'use client';

import * as React from 'react';
import Link from 'next/link';
import { ListChecks, Mail, MessageCircle } from 'lucide-react';
import {
  Badge,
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
  formatDurationMs,
  formatExecutionTime,
  type RecentExecutionItem,
} from '../_data/fixtures';

type ExecutionFilter = 'All' | 'Succeeded' | 'Failed' | 'Queued';

const STATUS_FILTERS: { value: ExecutionFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Succeeded', label: 'Success' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Queued', label: 'Queued' },
];

export function RecentExecutionsCard({
  executions,
}: {
  executions: RecentExecutionItem[];
}) {
  const [statusFilter, setStatusFilter] = React.useState<ExecutionFilter>('All');

  const filteredExecutions = React.useMemo(() => {
    if (statusFilter === 'All') return executions;
    return executions.filter((item) => item.status === statusFilter);
  }, [executions, statusFilter]);

  return (
    <Card className="shadow-xs">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-3">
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

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter executions by status"
            className="inline-flex h-7 items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5"
          >
            {STATUS_FILTERS.map((filter) => {
              const selected = statusFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStatusFilter(filter.value)}
                  className={cn(
                    'cursor-pointer rounded-sm px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    selected
                      ? 'bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <Link
            href="/workspace/executions"
            className="text-xs font-medium text-brand hover:text-brand-hover hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            View all
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {filteredExecutions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border py-8 text-center">
            <p className="text-sm font-medium text-text-primary">
              No executions match this status
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Clear the status filter to see all fixture executions.
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className="mt-3 cursor-pointer rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Show all
            </button>
          </div>
        ) : (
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
              {filteredExecutions.map((row) => {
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
                      {formatExecutionTime(row.executedAt)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
