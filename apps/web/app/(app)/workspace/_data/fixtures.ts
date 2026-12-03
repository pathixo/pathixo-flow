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
  duration: string;
  time: string;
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
    duration: '312ms',
    time: '2m ago',
  },
  {
    id: 'exec-2',
    workflow: 'Invoice Payment Reminder',
    channel: 'Email',
    correlationId: 'corr_7c4b02',
    status: 'Succeeded',
    duration: '485ms',
    time: '14m ago',
  },
  {
    id: 'exec-3',
    workflow: 'Appointment Follow-up',
    channel: 'WhatsApp',
    correlationId: 'corr_5e9d11',
    status: 'Queued',
    duration: '—',
    time: '27m ago',
  },
  {
    id: 'exec-4',
    workflow: 'New Lead Welcome',
    channel: 'Email',
    correlationId: 'corr_3a1f88',
    status: 'Failed',
    duration: '1,204ms',
    time: '1h ago',
  },
];
