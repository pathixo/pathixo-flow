export type HealthCheckState = 'healthy' | 'warning' | 'pending';

export interface SystemHealthCheckItem {
  id: string;
  label: string;
  component: string;
  statusLabel: string;
  detail: string;
  state: HealthCheckState;
}

export interface QueueStatusBucket {
  id: 'pending' | 'processing' | 'completed' | 'failed';
  label: string;
  count: number;
  note: string;
}

export interface SystemEventItem {
  id: string;
  eventType: string;
  severity: 'Info' | 'Warning' | 'Error';
  description: string;
  timestamp: string;
}

export interface OperationErrorItem {
  id: string;
  category: 'Consent Guard' | 'Provider Disconnected' | 'Template Validation';
  frequency24h: number;
  message: string;
  relatedExecutionId: string;
  lastOccurredAt: string;
  diagnosticDetail: string;
}

export const SYSTEM_HEALTH_CHECKS: SystemHealthCheckItem[] = [
  {
    id: 'engine',
    label: 'Automation Engine',
    component: 'Workflow Evaluator (Preview)',
    statusLabel: 'Simulated Healthy',
    detail: 'Frontend fixture orchestration active; backend worker pending.',
    state: 'pending',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp Provider',
    component: 'Meta Cloud API',
    statusLabel: 'Not Connected',
    detail: 'Awaiting whatsapp-automation deployment and workspace pairing.',
    state: 'warning',
  },
  {
    id: 'email',
    label: 'Email Provider',
    component: 'Amazon SES / Resend',
    statusLabel: 'Planned Phase',
    detail: 'Scheduled for email-automation rollout; not active yet.',
    state: 'pending',
  },
  {
    id: 'database',
    label: 'PostgreSQL Database',
    component: 'Auth & Session Store',
    statusLabel: 'Configured (Auth)',
    detail: 'Auth tables active; domain workflow & ledger tables pending.',
    state: 'healthy',
  },
  {
    id: 'queue',
    label: 'Queue Service',
    component: 'BullMQ / Redis',
    statusLabel: 'Not Connected',
    detail: 'Pending @pathixo/queue worker bootstrap.',
    state: 'pending',
  },
  {
    id: 'webhook',
    label: 'Webhook Gateway',
    component: 'Meta & Email Callbacks',
    statusLabel: 'Inactive',
    detail: 'No inbound delivery callback traffic configured.',
    state: 'warning',
  },
];

export const QUEUE_MONITORING_BUCKETS: QueueStatusBucket[] = [
  { id: 'pending', label: 'Pending Jobs', count: 12, note: 'Simulated queue backlog' },
  { id: 'processing', label: 'Processing Jobs', count: 3, note: 'Simulated active slots' },
  { id: 'completed', label: 'Completed (24h)', count: 1276, note: 'Fixture executions' },
  { id: 'failed', label: 'Failed / DLQ', count: 8, note: 'Requires retry/triage' },
];

export const SYSTEM_EVENTS_FIXTURE: SystemEventItem[] = [
  {
    id: 'evt_01jf9a',
    eventType: 'CONSENT_GUARD_BLOCK',
    severity: 'Warning',
    description: 'Stopped outbound dispatch for Payment Reminder due to STOP opt-out record.',
    timestamp: '2026-12-09T07:22:00Z',
  },
  {
    id: 'evt_01jf98',
    eventType: 'PROVIDER_CHECK_PENDING',
    severity: 'Info',
    description: 'Workspace Meta Cloud API pairing check returned unconfigured.',
    timestamp: '2026-12-09T06:00:00Z',
  },
  {
    id: 'evt_01jf40',
    eventType: 'EMAIL_SERVICE_UNWIRED',
    severity: 'Error',
    description: 'Customer Welcome Message preview halted cleanly: email-automation inactive.',
    timestamp: '2026-12-06T14:05:00Z',
  },
  {
    id: 'evt_01jf00',
    eventType: 'TEMPLATE_RENDER_ERR',
    severity: 'Error',
    description: 'Missing placeholder {{2}} caught before dispatch in Abandoned Cart Reminder.',
    timestamp: '2026-12-04T09:18:00Z',
  },
];

export const OPERATION_ERRORS_FIXTURE: OperationErrorItem[] = [
  {
    id: 'err-1',
    category: 'Consent Guard',
    frequency24h: 5,
    message: 'CONSENT_SUPPRESSED: Contact opted out via STOP keyword',
    relatedExecutionId: 'exec_01jf95c71',
    lastOccurredAt: '2026-12-09T07:22:00Z',
    diagnosticDetail:
      'Execution exec_01jf95c71 (corr_3a1f88) blocked pre-dispatch because whatsapp_consent=opted_out.',
  },
  {
    id: 'err-2',
    category: 'Provider Disconnected',
    frequency24h: 0,
    message: 'PROVIDER_NOT_CONNECTED: Email worker (SES/Resend) pending setup',
    relatedExecutionId: 'exec_01jf408y1',
    lastOccurredAt: '2026-12-06T14:05:00Z',
    diagnosticDetail:
      'Execution exec_01jf408y1 (corr_7c4b02) skipped provider call because email-automation service is planned.',
  },
  {
    id: 'err-3',
    category: 'Template Validation',
    frequency24h: 0,
    message: 'TEMPLATE_VARIABLE_MISSING: Required variable {{2}} omitted',
    relatedExecutionId: 'exec_01jf009n5',
    lastOccurredAt: '2026-12-04T09:18:00Z',
    diagnosticDetail:
      'Execution exec_01jf009n5 (corr_0f5d39) aborted in template renderer for checkout_recovery_notice.',
  },
];

export const operationsService = {
  getSnapshot() {
    return {
      healthChecks: SYSTEM_HEALTH_CHECKS,
      queues: QUEUE_MONITORING_BUCKETS,
      events: SYSTEM_EVENTS_FIXTURE,
      errors: OPERATION_ERRORS_FIXTURE,
    };
  },
};
