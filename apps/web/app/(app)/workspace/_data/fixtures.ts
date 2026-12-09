export interface OverviewStat {
  id: 'executions' | 'success-rate' | 'queue-depth' | 'failures';
  label: string;
  value: string;
  delta?: string;
}

export type ActivityRange = '24h' | '7d' | '30d';

export interface AutomationActivityPoint {
  id: string;
  timeLabel: string;
  succeeded: number;
  failed: number;
}

export interface ChannelStatusItem {
  id: 'whatsapp' | 'email';
  name: string;
  provider: string;
  status: 'Not connected' | 'Pending setup';
  lastEvent: string;
  activitySummary: string;
  href: '/workspace/whatsapp' | '/workspace/email';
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
  {
    id: 'executions',
    label: 'Total Executions (24h)',
    value: '1,284',
    delta: '+4.2% vs prior 24h',
  },
  {
    id: 'success-rate',
    label: 'Success Rate',
    value: '99.4%',
    delta: 'Fixture baseline',
  },
  {
    id: 'queue-depth',
    label: 'Queue Depth',
    value: '12',
    delta: 'In-flight jobs',
  },
  {
    id: 'failures',
    label: 'Failed Executions',
    value: '8',
    delta: '0.6% of runs',
  },
];

export const AUTOMATION_ACTIVITY: AutomationActivityPoint[] = [
  { id: 't-00', timeLabel: '00:00', succeeded: 62, failed: 0 },
  { id: 't-02', timeLabel: '02:00', succeeded: 48, failed: 1 },
  { id: 't-04', timeLabel: '04:00', succeeded: 44, failed: 0 },
  { id: 't-06', timeLabel: '06:00', succeeded: 78, failed: 1 },
  { id: 't-08', timeLabel: '08:00', succeeded: 118, failed: 1 },
  { id: 't-10', timeLabel: '10:00', succeeded: 146, failed: 2 },
  { id: 't-12', timeLabel: '12:00', succeeded: 132, failed: 1 },
  { id: 't-14', timeLabel: '14:00', succeeded: 158, failed: 0 },
  { id: 't-16', timeLabel: '16:00', succeeded: 164, failed: 1 },
  { id: 't-18', timeLabel: '18:00', succeeded: 138, failed: 1 },
  { id: 't-20', timeLabel: '20:00', succeeded: 104, failed: 0 },
  { id: 't-22', timeLabel: '22:00', succeeded: 84, failed: 0 },
];

export const AUTOMATION_ACTIVITY_BY_RANGE: Record<
  ActivityRange,
  AutomationActivityPoint[]
> = {
  '24h': AUTOMATION_ACTIVITY,
  '7d': [
    { id: 'd-1', timeLabel: 'Dec 03', succeeded: 1120, failed: 9 },
    { id: 'd-2', timeLabel: 'Dec 04', succeeded: 1245, failed: 6 },
    { id: 'd-3', timeLabel: 'Dec 05', succeeded: 1190, failed: 11 },
    { id: 'd-4', timeLabel: 'Dec 06', succeeded: 1340, failed: 7 },
    { id: 'd-5', timeLabel: 'Dec 07', succeeded: 1412, failed: 5 },
    { id: 'd-6', timeLabel: 'Dec 08', succeeded: 1298, failed: 8 },
    { id: 'd-7', timeLabel: 'Dec 09', succeeded: 1276, failed: 8 },
  ],
  '30d': [
    { id: 'm-1', timeLabel: 'Nov 12', succeeded: 2890, failed: 18 },
    { id: 'm-2', timeLabel: 'Nov 15', succeeded: 3120, failed: 24 },
    { id: 'm-3', timeLabel: 'Nov 18', succeeded: 3410, failed: 19 },
    { id: 'm-4', timeLabel: 'Nov 21', succeeded: 3280, failed: 15 },
    { id: 'm-5', timeLabel: 'Nov 24', succeeded: 3650, failed: 22 },
    { id: 'm-6', timeLabel: 'Nov 27', succeeded: 3520, failed: 17 },
    { id: 'm-7', timeLabel: 'Nov 30', succeeded: 3890, failed: 21 },
    { id: 'm-8', timeLabel: 'Dec 03', succeeded: 3740, failed: 16 },
    { id: 'm-9', timeLabel: 'Dec 06', succeeded: 4020, failed: 19 },
    { id: 'm-10', timeLabel: 'Dec 09', succeeded: 3910, failed: 14 },
  ],
};

export const CHANNEL_STATUS: ChannelStatusItem[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    provider: 'Meta Cloud API',
    status: 'Not connected',
    lastEvent: 'No live events (fixture)',
    activitySummary: '1,042 fixture dispatches (24h)',
    href: '/workspace/whatsapp',
  },
  {
    id: 'email',
    name: 'Email',
    provider: 'Amazon SES / Resend',
    status: 'Pending setup',
    lastEvent: 'No live events (fixture)',
    activitySummary: '242 fixture dispatches (24h)',
    href: '/workspace/email',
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
