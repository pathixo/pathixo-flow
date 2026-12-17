import * as React from 'react';
import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  Layers,
  Zap,
} from 'lucide-react';
import { Card, CardContent, cn } from '@pathixo/ui';
import type { OverviewStat } from '../_data/fixtures';

const STAT_META: Record<
  OverviewStat['id'],
  {
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    deltaPositive?: boolean;
  }
> = {
  executions: {
    icon: Zap,
    iconBg: 'bg-brand-subtle text-brand',
    deltaPositive: true,
  },
  'success-rate': {
    icon: CheckCircle2,
    iconBg: 'bg-success-bg text-success',
  },
  'queue-depth': {
    icon: Layers,
    iconBg: 'bg-surface-subtle text-text-secondary',
  },
  failures: {
    icon: AlertTriangle,
    iconBg: 'bg-danger-bg text-danger',
  },
};

export function OverviewKpiGrid({ stats }: { stats: OverviewStat[] }) {
  return (
    <section
      aria-label="Summary metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => {
        const meta = STAT_META[stat.id];
        const Icon = meta.icon;
        return (
          <Card key={stat.id} className="shadow-xs transition-colors hover:border-text-muted/40">
            <CardContent className="p-4 pt-4">
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                    meta.iconBg
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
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
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
