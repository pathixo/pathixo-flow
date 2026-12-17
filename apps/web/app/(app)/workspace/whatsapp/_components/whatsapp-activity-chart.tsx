'use client';

import * as React from 'react';
import { Activity, Unplug } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  cn,
} from '@pathixo/ui';
import type {
  WhatsappActivityPoint,
  WhatsappActivityRange,
} from '../_data/fixtures';

interface WhatsappActivityChartProps {
  range: WhatsappActivityRange;
  points: WhatsappActivityPoint[];
  showFixtures: boolean;
  loading: boolean;
  onEnableFixtures: () => void;
}

const RANGE_DESCRIPTIONS: Record<WhatsappActivityRange, string> = {
  '24h': '24 hours',
  '7d': '7 days',
  '30d': '30 days',
};

function formatAxisTick(value: number): string {
  if (value === 0) return '0';
  if (value >= 1000) {
    const k = value / 1000;
    return Number.isInteger(k) ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return String(value);
}

export function WhatsappActivityChart({
  range,
  points,
  showFixtures,
  loading,
  onEnableFixtures,
}: WhatsappActivityChartProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    setActiveIndex(null);
  }, [range, showFixtures]);

  const rawMax = Math.max(
    1,
    ...points.map((point) => point.delivered + point.failed)
  );
  // Round ceiling to a clean chart tick multiple
  const step = rawMax >= 1000 ? 500 : rawMax >= 100 ? 50 : 10;
  const maxTotal = Math.ceil(rawMax / step) * step;

  const totalDelivered = points.reduce((sum, p) => sum + p.delivered, 0);
  const totalFailed = points.reduce((sum, p) => sum + p.failed, 0);
  const activePoint = activeIndex !== null ? points[activeIndex] ?? null : null;

  const yTicks = [maxTotal, Math.round(maxTotal / 2), 0];

  return (
    <Card className="shadow-xs h-full flex flex-col justify-between">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-4 space-y-0 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
            aria-hidden="true"
          >
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Message activity
            </CardTitle>
            <p className="mt-0.5 text-xs text-text-secondary">
              {showFixtures
                ? `Last ${RANGE_DESCRIPTIONS[range]} (fixture)`
                : 'Live timeline unavailable while disconnected'}
            </p>
          </div>
        </div>

        {showFixtures && !loading && (
          <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
            <div className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              <span>
                Delivered ({totalDelivered.toLocaleString('en-US')})
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
              <span>Failed ({totalFailed.toLocaleString('en-US')})</span>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : !showFixtures ? (
          <EmptyState
            icon={<Unplug className="h-5 w-5" />}
            title="No live delivery timeline"
            headingLevel="h3"
            description="Connect Meta Cloud API to stream outbound delivery and failure volume."
            className="py-8"
            action={
              <button
                type="button"
                onClick={onEnableFixtures}
                className="cursor-pointer rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Show fixture preview
              </button>
            }
          />
        ) : (
          <>
            <div
              aria-live="polite"
              aria-atomic="true"
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-subtle bg-surface-subtle px-3 py-1.5 text-xs"
            >
              {activePoint ? (
                <>
                  <span className="font-mono font-medium text-text-primary">
                    {range === '24h'
                      ? `${activePoint.timeLabel} UTC`
                      : activePoint.timeLabel}
                  </span>
                  <span className="text-text-secondary tabular-nums">
                    Sent: {activePoint.sent.toLocaleString('en-US')} · Delivered:{' '}
                    <span className="font-medium text-success">
                      {activePoint.delivered.toLocaleString('en-US')}
                    </span>{' '}
                    · Read:{' '}
                    <span className="font-medium text-text-primary">
                      {activePoint.read.toLocaleString('en-US')}
                    </span>{' '}
                    · Failed:{' '}
                    <span className="font-medium text-danger">
                      {activePoint.failed.toLocaleString('en-US')}
                    </span>
                  </span>
                </>
              ) : (
                <span className="text-text-secondary">
                  Hover or focus a bar to inspect delivery breakdown.
                </span>
              )}
            </div>

            <div
              role="group"
              aria-label={`WhatsApp message activity over ${RANGE_DESCRIPTIONS[range]}`}
              className="flex items-stretch gap-3 pt-2"
            >
              {/* Y-Axis Scale */}
              <div
                aria-hidden="true"
                className="flex h-40 shrink-0 flex-col justify-between pb-6 text-right font-mono text-xs tabular-nums text-text-secondary"
              >
                {yTicks.map((tick) => (
                  <span key={tick}>{formatAxisTick(tick)}</span>
                ))}
              </div>

              {/* Plot Area */}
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
                  className="relative grid h-40 items-end gap-1 pb-6 sm:gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))`,
                  }}
                >
                  {points.map((point, index) => {
                    const total = point.delivered + point.failed;
                    const totalPct = Math.max(
                      4,
                      Math.round((total / maxTotal) * 100)
                    );
                    const failedPct =
                      point.failed > 0
                        ? Math.max(6, Math.round((point.failed / total) * 100))
                        : 0;
                    const isSelected = activeIndex === index;
                    const showLabel = points.length <= 7 || index % 2 === 0;

                    return (
                      <button
                        key={point.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(index)}
                        onMouseLeave={() => setActiveIndex(null)}
                        onFocus={() => setActiveIndex(index)}
                        onBlur={() => setActiveIndex(null)}
                        aria-label={`${
                          range === '24h'
                            ? `${point.timeLabel} UTC`
                            : point.timeLabel
                        }: ${point.delivered} delivered, ${point.read} read, ${point.failed} failed`}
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
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
