import * as React from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCheck,
  Eye,
  Info,
  Send,
} from 'lucide-react';
import { Card, CardContent, Skeleton, cn } from '@pathixo/ui';
import type { WhatsappKpiMetric } from '../_data/fixtures';

const KPI_META: Record<
  WhatsappKpiMetric['id'],
  {
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    strokeClass: string;
  }
> = {
  sent: {
    icon: Send,
    iconBg: 'bg-brand-subtle text-brand',
    strokeClass: 'text-brand',
  },
  delivered: {
    icon: CheckCheck,
    iconBg: 'bg-success-bg text-success',
    strokeClass: 'text-success',
  },
  read: {
    icon: Eye,
    iconBg: 'bg-surface-subtle text-text-secondary',
    strokeClass: 'text-text-secondary',
  },
  failed: {
    icon: AlertTriangle,
    iconBg: 'bg-danger-bg text-danger',
    strokeClass: 'text-danger',
  },
};

function buildSparklinePoints(values: number[]): string {
  if (values.length === 0) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const width = 64;
  const height = 22;

  return values
    .map((val, idx) => {
      const x =
        values.length === 1 ? width / 2 : (idx / (values.length - 1)) * width;
      const y = height - ((val - min) / span) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

interface WhatsappKpiGridProps {
  metrics: WhatsappKpiMetric[];
  showFixtures: boolean;
  loading: boolean;
}

export function WhatsappKpiGrid({
  metrics,
  showFixtures,
  loading,
}: WhatsappKpiGridProps) {
  if (loading) {
    return (
      <section
        aria-label="WhatsApp delivery metrics loading"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="shadow-xs">
            <CardContent className="p-4 pt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-8" />
              </div>
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-4 w-32" />
            </CardContent>
          </Card>
        ))}
      </section>
    );
  }

  return (
    <section
      aria-label="WhatsApp messaging metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => {
        const meta = KPI_META[metric.id];
        const Icon = meta.icon;
        const tooltipId = `wa-kpi-tip-${metric.id}`;
        const points = buildSparklinePoints(metric.sparkline);

        return (
          <Card
            key={metric.id}
            className="shadow-xs transition-colors hover:border-text-muted/40"
          >
            <CardContent className="p-4 pt-4">
              <div className="flex items-start justify-between gap-2">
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
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-xs font-medium text-text-secondary truncate">
                        {metric.label}
                      </h2>
                      <div className="relative group/tip shrink-0">
                        <button
                          type="button"
                          aria-label={`About ${metric.label}`}
                          aria-describedby={tooltipId}
                          className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-sm text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Info className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <div
                          id={tooltipId}
                          role="tooltip"
                          className="pointer-events-none invisible opacity-0 group-hover/tip:visible group-hover/tip:opacity-100 group-focus-within/tip:visible group-focus-within/tip:opacity-100 absolute right-0 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 top-full z-20 mt-1.5 w-56 rounded-md border border-border bg-surface p-2 text-xs text-text-secondary shadow-md transition-opacity"
                        >
                          {metric.tooltip}
                        </div>
                      </div>
                    </div>

                    <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
                      {showFixtures ? metric.value : '—'}
                    </div>
                  </div>
                </div>

                {showFixtures && points && (
                  <svg
                    width="64"
                    height="22"
                    viewBox="0 0 64 22"
                    className={cn('shrink-0 mt-1', meta.strokeClass)}
                    aria-hidden="true"
                  >
                    <polyline
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={points}
                    />
                  </svg>
                )}
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 pl-12 text-xs text-text-secondary">
                {showFixtures ? (
                  <p className="flex items-center gap-1 truncate">
                    {metric.deltaTone === 'positive' && (
                      <ArrowUp
                        className="h-3 w-3 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    )}
                    {metric.deltaTone === 'negative' && (
                      <ArrowDown
                        className="h-3 w-3 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{metric.delta}</span>
                  </p>
                ) : (
                  <span className="truncate">Provider disconnected</span>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
