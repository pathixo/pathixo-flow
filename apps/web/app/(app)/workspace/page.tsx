import { Database } from 'lucide-react';
import { AutomationActivityChart } from './_components/automation-activity-chart';
import { ChannelHealthCard } from './_components/channel-health-card';
import { LedgerStatusCard } from './_components/ledger-status-card';
import { OverviewKpiGrid } from './_components/overview-kpi-grid';
import { RecentExecutionsCard } from './_components/recent-executions-card';
import {
  AUTOMATION_ACTIVITY_BY_RANGE,
  CHANNEL_STATUS,
  OVERVIEW_STATS,
  RECENT_EXECUTIONS,
} from './_data/fixtures';

export default function WorkspaceOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            Overview
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Monitor your automation activity, channel health and operational performance.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text-primary shadow-xs">
          <Database className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          <span>Fixture Data</span>
        </div>
      </div>

      {/* KPI Cards */}
      <OverviewKpiGrid stats={OVERVIEW_STATS} />

      {/* Automation Activity */}
      <AutomationActivityChart seriesByRange={AUTOMATION_ACTIVITY_BY_RANGE} />

      {/* Channel Health + Usage & Financial Ledger */}
      <section
        aria-label="Channel health and financial ledger"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <ChannelHealthCard channels={CHANNEL_STATUS} />
        <LedgerStatusCard />
      </section>

      {/* Recent Executions */}
      <RecentExecutionsCard executions={RECENT_EXECUTIONS} />
    </div>
  );
}
