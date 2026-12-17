'use client';

import * as React from 'react';
import { Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, cn } from '@pathixo/ui';
import type {
  ActivityRange,
  AutomationActivityPoint,
} from '../_data/fixtures';

interface AutomationActivityChartProps {
  seriesByRange: Record<ActivityRange, AutomationActivityPoint[]>;
}

const RANGE_OPTIONS: {
  value: ActivityRange;
  label: string;
  subtitle: string;
}[] = [
  { value: '24h', label: '24h', subtitle: 'Execution volume over the last 24h (fixture)' },
  { value: '7d', label: '7 days', subtitle: 'Execution volume over the last 7 days (fixture)' },
  { value: '30d', label: '30 days', subtitle: 'Execution volume over the last 30 days (fixture)' },
];

export function AutomationActivityChart({
  seriesByRange,
}: AutomationActivityChartProps) {
  const [range, setRange] = React.useState<ActivityRange>('24h');
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  const points = seriesByRange[range];
  const rangeMeta =
    RANGE_OPTIONS.find((item) => item.value === range) ?? RANGE_OPTIONS[0];

  const maxTotal = Math.max(
    1,
    ...points.map((point) => point.succeeded + point.failed)
  );
  const totalSucceeded = points.reduce((sum, p) => sum + p.succeeded, 0);
  const totalFailed = points.reduce((sum, p) => sum + p.failed, 0);
  const activePoint = activeIndex !== null ? points[activeIndex] ?? null : null;

  const handleRangeChange = (nextRange: ActivityRange) => {
    setRange(nextRange);
    setActiveIndex(null);
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-4 space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
            aria-hidden="true"
          >
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Automation activity
            </CardTitle>
            <p className="mt-0.5 text-xs text-text-secondary">
              {rangeMeta?.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
          <div className="flex items-center gap-4">
            <div className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-success" aria-hidden="true" />
              <span>
                Successful ({totalSucceeded.toLocaleString('en-US')})
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-danger" aria-hidden="true" />
              <span>Failed ({totalFailed.toLocaleString('en-US')})</span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Activity date range"
            className="inline-flex h-7 items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5"
          >
            {RANGE_OPTIONS.map((opt) => {
              const selected = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleRangeChange(opt.value)}
                  className={cn(
                    'cursor-pointer rounded-sm px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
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
                {range === '24h'
                  ? `${activePoint.timeLabel} UTC`
                  : activePoint.timeLabel}
              </span>
              <span className="text-text-secondary tabular-nums">
                Total: {(activePoint.succeeded + activePoint.failed).toLocaleString('en-US')}{' '}
                · Succeeded:{' '}
                <span className="font-medium text-success">
                  {activePoint.succeeded.toLocaleString('en-US')}
                </span>{' '}
                · Failed:{' '}
                <span className="font-medium text-danger">
                  {activePoint.failed.toLocaleString('en-US')}
                </span>
              </span>
            </>
          ) : (
            <span className="text-text-secondary">
              Hover or focus a time interval to inspect execution breakdown.
            </span>
          )}
        </div>

        <div
          role="group"
          aria-label={`Automation execution activity over ${rangeMeta?.label ?? range} showing successful and failed executions`}
          className="relative pt-2"
        >
          {/* Subtle baseline gridlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-2 bottom-6 flex flex-col justify-between"
          >
            <div className="border-b border-dashed border-border-subtle" />
            <div className="border-b border-dashed border-border-subtle" />
            <div className="border-b border-border" />
          </div>

          <div
            className="relative grid h-40 items-end gap-1 pb-6 sm:gap-2"
            style={{
              gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))`,
            }}
          >
            {points.map((point, index) => {
              const total = point.succeeded + point.failed;
              const totalPct = Math.max(4, Math.round((total / maxTotal) * 100));
              const failedPct =
                point.failed > 0
                  ? Math.max(6, Math.round((point.failed / total) * 100))
                  : 0;
              const isSelected = activeIndex === index;
              const showLabel =
                points.length <= 7 || index % 2 === 0;

              return (
                <button
                  key={point.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(null)}
                  aria-label={`${
                    range === '24h' ? `${point.timeLabel} UTC` : point.timeLabel
                  }: ${point.succeeded} succeeded, ${point.failed} failed`}
                  className={cn(
                    'group relative flex h-full cursor-pointer flex-col items-center justify-end rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    isSelected
                      ? 'bg-surface-subtle'
                      : 'hover:bg-surface-subtle/50'
                  )}
                >
                  <div
                    className="flex w-2.5 flex-col justify-end overflow-hidden rounded-t-sm transition-all sm:w-3.5"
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
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-xs text-text-secondary hidden sm:inline">
                    {showLabel ? point.timeLabel : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
