'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  RotateCw,
  SkipForward,
} from 'lucide-react';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@pathixo/ui';
import { formatConsoleTimestamp } from '@/lib/services/demo-storage';
import {
  formatExecutionDuration,
  type ExecutionItem,
  type ExecutionStatus,
} from '@/lib/services/executions';

interface ExecutionDetailDialogProps {
  execution: ExecutionItem | null;
  onOpenChange: (open: boolean) => void;
  onRetrySimulated: (execution: ExecutionItem) => void;
  onCopyId: (executionId: string) => void;
  onExportLogs: (execution: ExecutionItem) => void;
}

const STATUS_BADGE: Record<
  ExecutionStatus,
  'success' | 'destructive' | 'warning' | 'brand'
> = {
  Successful: 'success',
  Failed: 'destructive',
  Queued: 'warning',
  Processing: 'brand',
};

export function ExecutionDetailDialog({
  execution,
  onOpenChange,
  onRetrySimulated,
  onCopyId,
  onExportLogs,
}: ExecutionDetailDialogProps) {
  return (
    <Dialog open={execution !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle className="font-mono text-base">
                {execution?.id ?? 'Execution details'}
              </DialogTitle>
              <DialogDescription className="mt-1">
                {execution?.workflowName} · Correlation{' '}
                <span className="font-mono">{execution?.correlationId}</span>
              </DialogDescription>
            </div>
            {execution && (
              <Badge variant={STATUS_BADGE[execution.status]}>
                {execution.status}
              </Badge>
            )}
          </div>
        </DialogHeader>

        {execution && (
          <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1 text-xs">
            {/* Key Metadata */}
            <div className="grid grid-cols-1 gap-2.5 rounded-md border border-border bg-surface-subtle/50 p-3 sm:grid-cols-3">
              <div>
                <div className="text-text-secondary">Channel</div>
                <div className="mt-0.5 font-medium text-text-primary">
                  {execution.channel}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Trigger</div>
                <div className="mt-0.5 font-medium text-text-primary">
                  {execution.triggerType}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Duration</div>
                <div className="mt-0.5 font-mono text-text-primary">
                  {formatExecutionDuration(execution.durationMs)}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Started at</div>
                <div className="mt-0.5 text-text-primary">
                  {formatConsoleTimestamp(execution.startedAt)}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Completed at</div>
                <div className="mt-0.5 text-text-primary">
                  {formatConsoleTimestamp(execution.completedAt)}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Related contact</div>
                <div className="mt-0.5 font-medium text-text-primary truncate">
                  {execution.contactName} ({execution.contactPhone})
                </div>
              </div>
            </div>

            {/* Failure Diagnostic */}
            {execution.errorMessage && (
              <div className="rounded-md border border-danger/30 bg-danger-bg p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-mono font-semibold text-danger">
                      {execution.errorMessage}
                    </div>
                    {execution.failureReason && (
                      <p className="mt-1 text-text-primary leading-relaxed">
                        {execution.failureReason}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step-by-step trace */}
            <div className="space-y-2">
              <div className="font-semibold text-text-primary">
                Execution steps
              </div>
              <div className="divide-y divide-border rounded-md border border-border">
                {execution.steps.map((step) => {
                  const Icon =
                    step.status === 'Succeeded'
                      ? CheckCircle2
                      : step.status === 'Failed'
                        ? AlertCircle
                        : step.status === 'Skipped'
                          ? SkipForward
                          : Clock;
                  const iconClass =
                    step.status === 'Succeeded'
                      ? 'text-success'
                      : step.status === 'Failed'
                        ? 'text-danger'
                        : 'text-text-secondary';

                  return (
                    <div
                      key={step.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${iconClass}`}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-text-primary">
                          {step.label}
                        </span>
                        <span className="text-text-secondary truncate">
                          — {step.detail}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-text-secondary">
                        <span>{formatExecutionDuration(step.durationMs)}</span>
                        <Badge
                          variant={
                            step.status === 'Succeeded'
                              ? 'success'
                              : step.status === 'Failed'
                                ? 'destructive'
                                : 'default'
                          }
                        >
                          {step.status}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trigger Payload */}
            <div className="space-y-1.5">
              <div className="font-semibold text-text-primary">
                Trigger payload (fixture)
              </div>
              <pre className="overflow-x-auto rounded-md border border-border bg-surface-subtle p-3 font-mono text-xs text-text-primary">
                {JSON.stringify(execution.triggerPayload, null, 2)}
              </pre>
            </div>

            {/* Retry History */}
            <div className="space-y-1.5">
              <div className="font-semibold text-text-primary">
                Retry history
              </div>
              {execution.retries.length === 0 ? (
                <p className="rounded-md border border-border bg-surface-subtle/40 px-3 py-2 text-text-secondary">
                  No manual or automatic retry attempts recorded.
                </p>
              ) : (
                <div className="divide-y divide-border rounded-md border border-border">
                  {execution.retries.map((retry) => (
                    <div
                      key={retry.attempt}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                    >
                      <div>
                        <span className="font-medium text-text-primary">
                          Attempt #{retry.attempt}
                        </span>
                        <span className="ml-2 text-text-secondary">
                          {retry.note}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="warning">{retry.outcome}</Badge>
                        <span className="text-text-secondary">
                          {formatConsoleTimestamp(retry.triggeredAt, true)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          {execution && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onCopyId(execution.id)}
              >
                <Copy className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy ID</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onExportLogs(execution)}
              >
                <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Logs</span>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link
                  href="/workspace/workflows"
                  onClick={() => onOpenChange(false)}
                  className="inline-flex items-center gap-1"
                >
                  <span>View Workflow</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {execution && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onRetrySimulated(execution)}
              >
                <RotateCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry (Simulated)</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
