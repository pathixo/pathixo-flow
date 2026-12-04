export interface OverviewStat {
  id: string;
  label: string;
  value: string;
  delta?: string;
}

export interface ChannelStatusItem {
  id: 'whatsapp' | 'email';
  name: string;
  provider: string;
  status: 'Configured (Fixture)' | 'Pending Setup';
  lastEvent: string;
}

export interface RecentExecutionItem {
  id: string;
  workflow: string;
  channel: 'WhatsApp' | 'Email';
  correlationId: string;
  status: 'Succeeded' | 'Failed' | 'Queued';
  /** Execution duration in milliseconds, or null while queued/in-flight. */
  durationMs: number | null;
  /** ISO 8601 UTC timestamp of execution. */
  executedAt: string;
}

const EXECUTION_TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

/** Format duration in milliseconds for table display at the rendering edge. */
export function formatDurationMs(durationMs: number | null): string {
  if (durationMs === null) return '—';
  return `${durationMs.toLocaleString('en-US')}ms`;
}

/** Format an ISO 8601 timestamp in deterministic UTC for table display. */
export function formatExecutionTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '—';
  return `${EXECUTION_TIME_FORMATTER.format(date)} UTC`;
}

export const OVERVIEW_STATS: OverviewStat[] = [
  { id: 'executions', label: 'Executions (24h)', value: '1,284', delta: '+4.2% vs prior 24h' },
  { id: 'success-rate', label: 'Success rate', value: '99.4%', delta: 'Fixture baseline' },
  { id: 'queue-depth', label: 'Queue depth', value: '12', delta: 'In-flight jobs' },
  { id: 'failures', label: 'Failures', value: '8', delta: '0.6% of runs' },
];

export const CHANNEL_STATUS: ChannelStatusItem[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    provider: 'Meta Cloud API',
    status: 'Pending Setup',
    lastEvent: 'No live events (fixture)',
  },
  {
    id: 'email',
    name: 'Email',
    provider: 'Amazon SES / Resend',
    status: 'Pending Setup',
    lastEvent: 'No live events (fixture)',
  },
];

export const RECENT_EXECUTIONS: RecentExecutionItem[] = [
  {
    id: 'exec-1',
    workflow: 'Inbound Lead Acknowledgement',
    channel: 'WhatsApp',
    correlationId: 'corr_8f2a19',
    status: 'Succeeded',
    durationMs: 312,
    executedAt: '2026-12-05T02:58:00Z',
  },
  {
    id: 'exec-2',
    workflow: 'Invoice Payment Reminder',
    channel: 'Email',
    correlationId: 'corr_7c4b02',
    status: 'Succeeded',
    durationMs: 485,
    executedAt: '2026-12-05T02:46:00Z',
  },
  {
    id: 'exec-3',
    workflow: 'Appointment Follow-up',
    channel: 'WhatsApp',
    correlationId: 'corr_5e9d11',
    status: 'Queued',
    durationMs: null,
    executedAt: '2026-12-05T02:33:00Z',
  },
  {
    id: 'exec-4',
    workflow: 'New Lead Welcome',
    channel: 'Email',
    correlationId: 'corr_3a1f88',
    status: 'Failed',
    durationMs: 1204,
    executedAt: '2026-12-05T02:00:00Z',
  },
];
