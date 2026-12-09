'use client';

import * as React from 'react';
import { Activity, PieChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, cn } from '@pathixo/ui';
import type {
  ExecutionItem,
  ExecutionTrendPoint,
} from '@/lib/services/executions';

interface ExecutionsAnalyticsProps {
  executions: ExecutionItem[];
  trendPoints: ExecutionTrendPoint[];
}

export function ExecutionsAnalytics({
  executions,
  trendPoints,
}: ExecutionsAnalyticsProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  const rawMax = Math.max(
    1,
    ...trendPoints.map((pt) => pt.successful + pt.failed)
  );
  const maxTotal = Math.ceil(rawMax / 50) * 50;
  const yTicks = [maxTotal, Math.round(maxTotal / 2), 0];
  const activePoint =
    activeIndex !== null ? trendPoints[activeIndex] ?? null : null;

  const totalExecs = executions.length;
  const safeTotal = Math.max(1, totalExecs);
  const succeededCount = executions.filter(
    (e) => e.status === 'Successful'
  ).length;
  const failedCount = executions.filter((e) => e.status === 'Failed').length;
  const queuedCount = executions.filter((e) => e.status === 'Queued').length;
  const processingCount = executions.filter(
    (e) => e.status === 'Processing'
  ).length;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const segSuccess = (succeededCount / safeTotal) * circumference;
  const segFailed = (failedCount / safeTotal) * circumference;
  const segQueued = (queuedCount / safeTotal) * circumference;
  const segProc = (processingCount / safeTotal) * circumference;

  const legendRows = [
    { label: 'Successful', count: succeededCount, dotClass: 'bg-success' },
    { label: 'Failed', count: failedCount, dotClass: 'bg-danger' },
    { label: 'Queued', count: queuedCount, dotClass: 'bg-warning' },
    { label: 'Processing', count: processingCount, dotClass: 'bg-brand' },
  ];

  return (
    <section
      aria-label="Execution volume and status distribution"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* Execution Volume Trend */}
      <Card className="shadow-xs lg:col-span-8 flex flex-col justify-between">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
              aria-hidden="true"
            >
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                Execution volume &amp; outcome trends
              </CardTitle>
              <p className="mt-0.5 text-xs text-text-secondary">
                Success vs. failure volume by 3-hour window (fixture)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              <span>Successful</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
              <span>Failed</span>
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <div
            aria-live="polite"
            aria-atomic="true"
            className="flex items-center justify-between rounded-md border border-border-subtle bg-surface-subtle px-3 py-1.5 text-xs"
          >
            {activePoint ? (
              <>
                <span className="font-mono font-medium text-text-primary">
                  {activePoint.label} UTC
                </span>
                <span className="tabular-nums text-text-secondary">
                  Total: {activePoint.successful + activePoint.failed} · Successful:{' '}
                  <span className="font-medium text-success">
                    {activePoint.successful}
                  </span>{' '}
                  · Failed:{' '}
                  <span className="font-medium text-danger">
                    {activePoint.failed}
                  </span>
                </span>
              </>
            ) : (
              <span className="text-text-secondary">
                Hover or focus a time interval to inspect execution outcome breakdown.
              </span>
            )}
          </div>

          <div
            role="group"
            aria-label="Execution trend chart over 24 hours"
            className="flex items-stretch gap-3 pt-1"
          >
            <div
              aria-hidden="true"
              className="flex h-36 shrink-0 flex-col justify-between pb-6 text-right font-mono text-xs tabular-nums text-text-secondary"
            >
              {yTicks.map((tick) => (
                <span key={tick}>{tick}</span>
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
                  gridTemplateColumns: `repeat(${trendPoints.length}, minmax(0, 1fr))`,
                }}
              >
                {trendPoints.map((pt, index) => {
                  const total = pt.successful + pt.failed;
                  const totalPct = Math.max(
                    4,
                    Math.round((total / maxTotal) * 100)
                  );
                  const failedPct =
                    pt.failed > 0
                      ? Math.max(6, Math.round((pt.failed / total) * 100))
                      : 0;
                  const isSelected = activeIndex === index;

                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseLeave={() => setActiveIndex(null)}
                      onFocus={() => setActiveIndex(index)}
                      onBlur={() => setActiveIndex(null)}
                      aria-label={`${pt.label} UTC: ${pt.successful} successful, ${pt.failed} failed`}
                      className={cn(
                        'group relative flex h-full cursor-pointer flex-col items-center justify-end rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                        isSelected
                          ? 'bg-surface-subtle'
                          : 'hover:bg-surface-subtle/50'
                      )}
                    >
                      <div
                        className="flex w-3 flex-col justify-end overflow-hidden rounded-t-sm transition-all sm:w-4"
                        style={{ height: `${totalPct}%` }}
                      >
                        {failedPct > 0 && (
                          <div
                            className="w-full bg-danger"
                            style={{ height: `${failedPct}%` }}
                          />
                        )}
                        <div className="w-full flex-1 bg-success/85 group-hover:bg-success" />
                      </div>
                      <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 font-mono text-xs text-text-secondary hidden sm:inline">
                        {pt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Distribution */}
      <Card className="shadow-xs lg:col-span-4 flex flex-col justify-between">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
              aria-hidden="true"
            >
              <PieChart className="h-4 w-4" />
            </div>
            <div>
              <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                Status distribution
              </CardTitle>
              <p className="mt-0.5 text-xs text-text-secondary">
                Current tracked runs ({totalExecs})
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-center">
          <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-nowrap">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 96 96"
                className="h-24 w-24 -rotate-90"
                role="img"
                aria-label={`${totalExecs} runs: ${succeededCount} successful, ${failedCount} failed, ${queuedCount} queued, ${processingCount} processing`}
              >
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-surface-subtle"
                />
                {succeededCount > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${segSuccess} ${circumference}`}
                    strokeDashoffset={0}
                    className="text-success"
                  />
                )}
                {failedCount > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${segFailed} ${circumference}`}
                    strokeDashoffset={-segSuccess}
                    className="text-danger"
                  />
                )}
                {queuedCount > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${segQueued} ${circumference}`}
                    strokeDashoffset={-(segSuccess + segFailed)}
                    className="text-warning"
                  />
                )}
                {processingCount > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${segProc} ${circumference}`}
                    strokeDashoffset={-(segSuccess + segFailed + segQueued)}
                    className="text-brand"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-semibold tabular-nums leading-none text-text-primary">
                  {totalExecs}
                </span>
                <span className="mt-0.5 text-xs text-text-secondary">Runs</span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-2 text-xs">
              {legendRows.map((row) => {
                const pct = Math.round((row.count / safeTotal) * 100);
                return (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 text-text-secondary">
                      <span
                        className={`h-2 w-2 rounded-sm shrink-0 ${row.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{row.label}</span>
                    </div>
                    <div className="font-mono tabular-nums font-medium text-text-primary">
                      {row.count}{' '}
                      <span className="text-text-secondary font-normal">
                        ({pct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
