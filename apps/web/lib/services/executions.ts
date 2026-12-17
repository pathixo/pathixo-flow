import {
  clearSessionState,
  downloadCsvFile,
  downloadTextFile,
  readSessionState,
  writeSessionState,
} from './demo-storage';

export type ExecutionStatus =
  | 'Successful'
  | 'Failed'
  | 'Queued'
  | 'Processing';

export type ExecutionDateFilter = '24h' | '7d' | '30d' | 'all';

export interface ExecutionStepRecord {
  id: string;
  label: string;
  status: 'Succeeded' | 'Failed' | 'Pending' | 'Skipped';
  durationMs: number | null;
  detail: string;
}

export interface ExecutionRetryRecord {
  attempt: number;
  triggeredAt: string;
  outcome: 'Failed' | 'Queued (Simulated)' | 'Succeeded (Simulated)';
  note: string;
}

export interface ExecutionItem {
  id: string;
  workflowName: string;
  channel: 'WhatsApp' | 'Email';
  triggerType: string;
  status: ExecutionStatus;
  durationMs: number | null;
  startedAt: string;
  completedAt: string | null;
  ageBucket: '24h' | '7d' | '30d';
  correlationId: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  triggerPayload: Record<string, string | number | boolean>;
  steps: ExecutionStepRecord[];
  errorMessage?: string;
  failureReason?: string;
  retries: ExecutionRetryRecord[];
}

export interface ExecutionTrendPoint {
  id: string;
  label: string;
  successful: number;
  failed: number;
}

const STORAGE_KEY = 'pathixo_demo_executions_v1';

export const SEEDED_EXECUTIONS: ExecutionItem[] = [
  {
    id: 'exec_01jf9a12b',
    workflowName: 'Inbound Lead Acknowledgement',
    channel: 'WhatsApp',
    triggerType: 'Lead Form Submitted',
    status: 'Successful',
    durationMs: 312,
    startedAt: '2026-12-09T09:54:00Z',
    completedAt: '2026-12-09T09:54:01Z',
    ageBucket: '24h',
    correlationId: 'corr_8f2a19',
    contactName: 'Alex Rivera',
    contactPhone: '+1 (202) 555-0142',
    contactEmail: 'alex.rivera@example.com',
    triggerPayload: {
      source: 'web_contact_form',
      idempotencyKey: 'lead_20261209_0142',
      optInVerified: true,
    },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 18, detail: 'Payload validated cleanly' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 42, detail: 'WhatsApp consent: opted_in' },
      { id: 's3', label: 'Template render', status: 'Succeeded', durationMs: 24, detail: 'lead_acknowledgement_utility' },
      { id: 's4', label: 'Provider dispatch', status: 'Succeeded', durationMs: 228, detail: 'Fixture dispatch recorded' },
    ],
    retries: [],
  },
  {
    id: 'exec_01jf98e04',
    workflowName: 'Order Confirmation',
    channel: 'WhatsApp',
    triggerType: 'Order Created',
    status: 'Successful',
    durationMs: 284,
    startedAt: '2026-12-09T09:31:00Z',
    completedAt: '2026-12-09T09:31:01Z',
    ageBucket: '24h',
    correlationId: 'corr_5e9d11',
    contactName: 'Priya Nair',
    contactPhone: '+1 (202) 555-0118',
    contactEmail: 'priya.nair@example.com',
    triggerPayload: {
      orderRef: 'ORD-4821',
      currency: 'USD',
      amountCents: 14900,
    },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 15, detail: 'Order event matched workflow' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 39, detail: 'WhatsApp consent: opted_in' },
      { id: 's3', label: 'Template render', status: 'Succeeded', durationMs: 20, detail: 'order_confirmation_utility' },
      { id: 's4', label: 'Provider dispatch', status: 'Succeeded', durationMs: 210, detail: 'Fixture dispatch recorded' },
    ],
    retries: [],
  },
  {
    id: 'exec_01jf95c71',
    workflowName: 'Payment Reminder',
    channel: 'WhatsApp',
    triggerType: 'Scheduled Cron',
    status: 'Failed',
    durationMs: 1204,
    startedAt: '2026-12-09T07:22:00Z',
    completedAt: '2026-12-09T07:22:02Z',
    ageBucket: '24h',
    correlationId: 'corr_3a1f88',
    contactName: 'Jordan Lee',
    contactPhone: '+1 (202) 555-0189',
    contactEmail: 'jordan.lee@example.com',
    triggerPayload: {
      invoiceId: 'INV-9021',
      dueInHours: 18,
      channel: 'whatsapp',
    },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 22, detail: 'Cron window matched' },
      { id: 's2', label: 'Consent & STOP check', status: 'Failed', durationMs: 36, detail: 'Recipient opted out via STOP keyword' },
      { id: 's3', label: 'Template render', status: 'Skipped', durationMs: null, detail: 'Halted prior to dispatch' },
      { id: 's4', label: 'Provider dispatch', status: 'Skipped', durationMs: null, detail: 'Policy compliance guard blocked send' },
    ],
    errorMessage: 'CONSENT_SUPPRESSED: Contact opted out via STOP.',
    failureReason: 'WhatsApp Business Policy compliance guard prevented dispatch to an opted-out recipient.',
    retries: [
      {
        attempt: 1,
        triggeredAt: '2026-12-09T07:22:00Z',
        outcome: 'Failed',
        note: 'Blocked cleanly by consent check — no retry attempted automatically.',
      },
    ],
  },
  {
    id: 'exec_01jf93b19',
    workflowName: 'Appointment Follow-up',
    channel: 'WhatsApp',
    triggerType: 'Scheduled Cron',
    status: 'Queued',
    durationMs: null,
    startedAt: '2026-12-09T06:50:00Z',
    completedAt: null,
    ageBucket: '24h',
    correlationId: 'corr_9d4e21',
    contactName: 'Samira Patel',
    contactPhone: '+1 (202) 555-0127',
    contactEmail: 'samira.patel@example.com',
    triggerPayload: {
      appointmentId: 'APT-310',
      slotUtc: '2026-12-10T06:50:00Z',
    },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 14, detail: 'Scheduled run queued' },
      { id: 's2', label: 'Consent & STOP check', status: 'Pending', durationMs: null, detail: 'Awaiting worker slot' },
      { id: 's3', label: 'Template render', status: 'Pending', durationMs: null, detail: 'Queued' },
      { id: 's4', label: 'Provider dispatch', status: 'Pending', durationMs: null, detail: 'Queued' },
    ],
    retries: [],
  },
  {
    id: 'exec_01jf90d44',
    workflowName: 'Inbound Lead Acknowledgement',
    channel: 'WhatsApp',
    triggerType: 'Lead Form Submitted',
    status: 'Processing',
    durationMs: 142,
    startedAt: '2026-12-09T06:12:00Z',
    completedAt: null,
    ageBucket: '24h',
    correlationId: 'corr_2c7b15',
    contactName: 'Marcus Chen',
    contactPhone: '+1 (202) 555-0153',
    contactEmail: 'marcus.chen@example.com',
    triggerPayload: {
      source: 'partner_webhook',
      idempotencyKey: 'lead_20261209_0153',
    },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 19, detail: 'Webhook accepted' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 41, detail: 'Consent active' },
      { id: 's3', label: 'Template render', status: 'Succeeded', durationMs: 28, detail: 'Rendered parameters' },
      { id: 's4', label: 'Provider dispatch', status: 'Pending', durationMs: null, detail: 'Awaiting delivery callback' },
    ],
    retries: [],
  },
  {
    id: 'exec_01jf610w8',
    workflowName: 'Order Confirmation',
    channel: 'WhatsApp',
    triggerType: 'Order Created',
    status: 'Successful',
    durationMs: 295,
    startedAt: '2026-12-07T16:15:00Z',
    completedAt: '2026-12-07T16:15:01Z',
    ageBucket: '7d',
    correlationId: 'corr_6a3f04',
    contactName: 'Elena Rostova',
    contactPhone: '+1 (202) 555-0171',
    contactEmail: 'elena.rostova@example.com',
    triggerPayload: { orderRef: 'ORD-4790', itemCount: 3 },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 16, detail: 'Order payload validated' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 38, detail: 'Consent valid' },
      { id: 's3', label: 'Template render', status: 'Succeeded', durationMs: 22, detail: 'order_confirmation_utility' },
      { id: 's4', label: 'Provider dispatch', status: 'Succeeded', durationMs: 219, detail: 'Fixture dispatch recorded' },
    ],
    retries: [],
  },
  {
    id: 'exec_01jf408y1',
    workflowName: 'Customer Welcome Message',
    channel: 'Email',
    triggerType: 'Webhook Event',
    status: 'Failed',
    durationMs: 540,
    startedAt: '2026-12-06T14:05:00Z',
    completedAt: '2026-12-06T14:05:01Z',
    ageBucket: '7d',
    correlationId: 'corr_7c4b02',
    contactName: 'Devon Brooks',
    contactPhone: '+1 (202) 555-0136',
    contactEmail: 'devon.brooks@example.com',
    triggerPayload: { accountTier: 'standard', channel: 'email' },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 14, detail: 'Draft simulation run' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 31, detail: 'Email consent: opted_in' },
      { id: 's3', label: 'Template render', status: 'Succeeded', durationMs: 19, detail: 'welcome_onboarding_email' },
      { id: 's4', label: 'Provider dispatch', status: 'Failed', durationMs: 476, detail: 'email-automation service not connected' },
    ],
    errorMessage: 'PROVIDER_NOT_CONNECTED: Email worker (SES/Resend) pending setup.',
    failureReason: 'Email automation service is planned for a future phase and is not active in this workspace.',
    retries: [],
  },
  {
    id: 'exec_01jf009n5',
    workflowName: 'Abandoned Cart Reminder',
    channel: 'WhatsApp',
    triggerType: 'Webhook Event',
    status: 'Failed',
    durationMs: 912,
    startedAt: '2026-12-04T09:18:00Z',
    completedAt: '2026-12-04T09:18:02Z',
    ageBucket: '7d',
    correlationId: 'corr_0f5d39',
    contactName: 'Hannah Kim',
    contactPhone: '+1 (202) 555-0108',
    contactEmail: 'hannah.kim@example.com',
    triggerPayload: { cartId: 'CART-718', abandonedMinutes: 120 },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 18, detail: 'Idle cart trigger' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 44, detail: 'Opted in' },
      { id: 's3', label: 'Template render', status: 'Failed', durationMs: 850, detail: 'Missing variable {{2}} in checkout summary' },
      { id: 's4', label: 'Provider dispatch', status: 'Skipped', durationMs: null, detail: 'Aborted on render failure' },
    ],
    errorMessage: 'TEMPLATE_VARIABLE_MISSING: Required placeholder {{2}} missing.',
    failureReason: 'Cart summary lacked formatted item count needed by checkout_recovery_notice.',
    retries: [],
  },
  {
    id: 'exec_01jd812k0',
    workflowName: 'Appointment Follow-up',
    channel: 'WhatsApp',
    triggerType: 'Scheduled Cron',
    status: 'Successful',
    durationMs: 368,
    startedAt: '2026-11-28T15:30:00Z',
    completedAt: '2026-11-28T15:30:01Z',
    ageBucket: '30d',
    correlationId: 'corr_4d2a66',
    contactName: 'Lucas Meyer',
    contactPhone: '+1 (202) 555-0179',
    contactEmail: 'lucas.meyer@example.com',
    triggerPayload: { appointmentId: 'APT-194' },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 15, detail: 'Cron trigger matched' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 37, detail: 'Opted in' },
      { id: 's3', label: 'Template render', status: 'Succeeded', durationMs: 21, detail: 'appointment_reminder_24h' },
      { id: 's4', label: 'Provider dispatch', status: 'Succeeded', durationMs: 295, detail: 'Fixture dispatch recorded' },
    ],
    retries: [],
  },
  {
    id: 'exec_01jc514h9',
    workflowName: 'Feedback Collection',
    channel: 'Email',
    triggerType: 'Manual Trigger',
    status: 'Successful',
    durationMs: 410,
    startedAt: '2026-11-20T10:05:00Z',
    completedAt: '2026-11-20T10:05:01Z',
    ageBucket: '30d',
    correlationId: 'corr_9b1f08',
    contactName: 'Nadia Al-Mansoor',
    contactPhone: '+1 (202) 555-0112',
    contactEmail: 'nadia.almansoor@example.com',
    triggerPayload: { ticketId: 'TCK-388', simulated: true },
    steps: [
      { id: 's1', label: 'Trigger ingested', status: 'Succeeded', durationMs: 12, detail: 'Manual test invocation' },
      { id: 's2', label: 'Consent & STOP check', status: 'Succeeded', durationMs: 30, detail: 'Email consent: opted_in' },
      { id: 's3', label: 'Template render', status: 'Succeeded', durationMs: 25, detail: 'csat_feedback_prompt' },
      { id: 's4', label: 'Provider dispatch', status: 'Succeeded', durationMs: 343, detail: 'Simulated preview run' },
    ],
    retries: [],
  },
];

export const EXECUTION_TREND_SERIES: ExecutionTrendPoint[] = [
  { id: 'et-1', label: '00:00', successful: 62, failed: 0 },
  { id: 'et-2', label: '03:00', successful: 49, failed: 1 },
  { id: 'et-3', label: '06:00', successful: 84, failed: 1 },
  { id: 'et-4', label: '09:00', successful: 142, failed: 2 },
  { id: 'et-5', label: '12:00', successful: 168, failed: 1 },
  { id: 'et-6', label: '15:00', successful: 194, failed: 1 },
  { id: 'et-7', label: '18:00', successful: 152, failed: 2 },
  { id: 'et-8', label: '21:00', successful: 108, failed: 0 },
];

export function formatExecutionDuration(durationMs: number | null): string {
  if (durationMs === null) return '—';
  return `${durationMs.toLocaleString('en-US')}ms`;
}

export const executionService = {
  load(): ExecutionItem[] {
    return readSessionState<ExecutionItem[]>(STORAGE_KEY, SEEDED_EXECUTIONS);
  },

  simulateRetry(items: ExecutionItem[], id: string): ExecutionItem[] {
    const nowIso = new Date().toISOString();
    const next = items.map((item) => {
      if (item.id !== id) return item;
      const nextAttempt = item.retries.length + 1;
      const priorReason = item.errorMessage
        ? ` (prior error: ${item.errorMessage})`
        : '';
      const retryEntry: ExecutionRetryRecord = {
        attempt: nextAttempt,
        triggeredAt: nowIso,
        outcome: 'Queued (Simulated)',
        note: `Simulated frontend retry enqueued cleanly (no backend worker call made)${priorReason}.`,
      };
      const queuedSteps: ExecutionStepRecord[] = [
        {
          id: 's1',
          label: 'Trigger ingested',
          status: 'Succeeded',
          durationMs: 12,
          detail: `Retry attempt #${nextAttempt} queued`,
        },
        {
          id: 's2',
          label: 'Consent & STOP check',
          status: 'Pending',
          durationMs: null,
          detail: 'Awaiting worker slot',
        },
        {
          id: 's3',
          label: 'Template render',
          status: 'Pending',
          durationMs: null,
          detail: 'Queued',
        },
        {
          id: 's4',
          label: 'Provider dispatch',
          status: 'Pending',
          durationMs: null,
          detail: 'Queued',
        },
      ];
      const updated: ExecutionItem = {
        ...item,
        status: 'Queued' as ExecutionStatus,
        durationMs: null,
        startedAt: nowIso,
        completedAt: null,
        steps: queuedSteps,
        retries: [retryEntry, ...item.retries],
      };
      delete updated.errorMessage;
      delete updated.failureReason;
      return updated;
    });
    writeSessionState(STORAGE_KEY, next);
    return next;
  },

  exportCsv(items: ExecutionItem[]): void {
    downloadCsvFile(
      'pathixo-executions-fixture.csv',
      [
        'Execution ID',
        'Workflow',
        'Channel',
        'Trigger',
        'Status',
        'Duration (ms)',
        'Correlation ID',
        'Started At (UTC)',
      ],
      items.map((item) => [
        item.id,
        item.workflowName,
        item.channel,
        item.triggerType,
        item.status,
        item.durationMs ?? '',
        item.correlationId,
        item.startedAt,
      ])
    );
  },

  exportSingleLog(item: ExecutionItem): void {
    downloadTextFile(
      `${item.id}-log-fixture.json`,
      JSON.stringify(
        {
          notice: 'Typed fixture/simulated execution log — not live production telemetry.',
          ...item,
        },
        null,
        2
      )
    );
  },

  reset(): ExecutionItem[] {
    clearSessionState(STORAGE_KEY);
    return SEEDED_EXECUTIONS;
  },
};
