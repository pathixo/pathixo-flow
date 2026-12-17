import type { ActivityRange } from '../../_data/fixtures';

export type WhatsappActivityRange = ActivityRange;

export interface WhatsappKpiMetric {
  id: 'sent' | 'delivered' | 'read' | 'failed';
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'neutral' | 'negative';
  tooltip: string;
  sparkline: number[];
}

export interface WhatsappActivityPoint {
  id: string;
  timeLabel: string;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
}

export interface ProviderCheckItem {
  id: 'api' | 'phone' | 'business' | 'webhook';
  label: string;
  statusLabel: string;
  detail: string;
  state: 'warning' | 'neutral';
}

export interface WhatsappTemplateItem {
  id: string;
  name: string;
  category: 'UTILITY' | 'AUTHENTICATION' | 'MARKETING';
  language: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  bodyPreview: string;
  updatedAt: string;
}

export interface WhatsappContactsSummary {
  total: number;
  optedIn: number;
  optedOut: number;
  pending: number;
}

export type MessageDirection = 'Outbound' | 'Inbound';
export type MessageDeliveryStatus =
  | 'Delivered'
  | 'Read'
  | 'Sent'
  | 'Failed'
  | 'Queued';

export interface WhatsappMessageRecord {
  id: string;
  workflow: string;
  recipientMasked: string;
  recipientTestFull: string;
  templateName: string | null;
  direction: MessageDirection;
  status: MessageDeliveryStatus;
  timestamp: string;
  ageBucket: WhatsappActivityRange;
  messageId: string;
  correlationId: string;
  errorDetail?: string;
}

const WHATSAPP_TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

/** Format an ISO 8601 UTC timestamp deterministically for table and modal display. */
export function formatWhatsappTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '—';
  return `${WHATSAPP_TIME_FORMATTER.format(date)} UTC`;
}

export const WHATSAPP_KPIS_BY_RANGE: Record<
  WhatsappActivityRange,
  WhatsappKpiMetric[]
> = {
  '24h': [
    {
      id: 'sent',
      label: 'Messages Sent',
      value: '2,480',
      delta: '+6.4% vs prior 24h',
      deltaTone: 'positive',
      tooltip:
        'Total outbound Meta Cloud API messages queued and submitted in the selected window (fixture).',
      sparkline: [32, 38, 35, 44, 52, 58, 54, 62, 68, 65],
    },
    {
      id: 'delivered',
      label: 'Messages Delivered',
      value: '2,418',
      delta: '97.5% delivery rate',
      deltaTone: 'positive',
      tooltip:
        'Messages confirmed delivered by Meta webhook status callbacks (fixture).',
      sparkline: [30, 36, 34, 42, 50, 56, 53, 60, 66, 64],
    },
    {
      id: 'read',
      label: 'Messages Read',
      value: '1,964',
      delta: '81.2% of delivered',
      deltaTone: 'neutral',
      tooltip:
        'Delivered messages where recipients have read receipts enabled and opened the message (fixture).',
      sparkline: [22, 26, 25, 31, 38, 44, 41, 48, 53, 51],
    },
    {
      id: 'failed',
      label: 'Failed Messages',
      value: '18',
      delta: '-0.3% vs prior 24h',
      deltaTone: 'negative',
      tooltip:
        'Messages rejected by Meta Cloud API or failing opt-in / template validation (fixture).',
      sparkline: [5, 4, 6, 3, 2, 4, 3, 2, 2, 1],
    },
  ],
  '7d': [
    {
      id: 'sent',
      label: 'Messages Sent',
      value: '16,940',
      delta: '+9.1% vs prior 7d',
      deltaTone: 'positive',
      tooltip:
        'Total outbound Meta Cloud API messages queued and submitted over 7 days (fixture).',
      sparkline: [42, 46, 51, 49, 58, 62, 66],
    },
    {
      id: 'delivered',
      label: 'Messages Delivered',
      value: '16,582',
      delta: '97.9% delivery rate',
      deltaTone: 'positive',
      tooltip:
        'Messages confirmed delivered by Meta webhook status callbacks over 7 days (fixture).',
      sparkline: [41, 45, 49, 48, 56, 61, 64],
    },
    {
      id: 'read',
      label: 'Messages Read',
      value: '13,410',
      delta: '80.9% of delivered',
      deltaTone: 'neutral',
      tooltip:
        'Delivered messages opened by recipients with read receipts active over 7 days (fixture).',
      sparkline: [32, 36, 39, 37, 45, 49, 52],
    },
    {
      id: 'failed',
      label: 'Failed Messages',
      value: '112',
      delta: '0.66% failure rate',
      deltaTone: 'negative',
      tooltip:
        'Messages rejected by Meta Cloud API or failing opt-in / template validation over 7 days (fixture).',
      sparkline: [19, 16, 18, 15, 14, 15, 15],
    },
  ],
  '30d': [
    {
      id: 'sent',
      label: 'Messages Sent',
      value: '71,280',
      delta: '+14.2% vs prior 30d',
      deltaTone: 'positive',
      tooltip:
        'Total outbound Meta Cloud API messages queued and submitted over 30 days (fixture).',
      sparkline: [36, 40, 44, 48, 47, 54, 58, 62, 66, 70],
    },
    {
      id: 'delivered',
      label: 'Messages Delivered',
      value: '69,712',
      delta: '97.8% delivery rate',
      deltaTone: 'positive',
      tooltip:
        'Messages confirmed delivered by Meta webhook status callbacks over 30 days (fixture).',
      sparkline: [35, 39, 43, 47, 46, 53, 56, 60, 65, 68],
    },
    {
      id: 'read',
      label: 'Messages Read',
      value: '56,490',
      delta: '81.0% of delivered',
      deltaTone: 'neutral',
      tooltip:
        'Delivered messages opened by recipients with read receipts active over 30 days (fixture).',
      sparkline: [28, 31, 35, 38, 37, 43, 45, 49, 52, 55],
    },
    {
      id: 'failed',
      label: 'Failed Messages',
      value: '468',
      delta: '0.66% failure rate',
      deltaTone: 'negative',
      tooltip:
        'Messages rejected by Meta Cloud API or failing opt-in / template validation over 30 days (fixture).',
      sparkline: [58, 52, 49, 46, 51, 44, 43, 41, 42, 42],
    },
  ],
};

export const WHATSAPP_ACTIVITY_BY_RANGE: Record<
  WhatsappActivityRange,
  WhatsappActivityPoint[]
> = {
  '24h': [
    { id: 'wa-00', timeLabel: '00:00', sent: 112, delivered: 109, read: 86, failed: 1 },
    { id: 'wa-02', timeLabel: '02:00', sent: 94, delivered: 91, read: 70, failed: 1 },
    { id: 'wa-04', timeLabel: '04:00', sent: 86, delivered: 85, read: 66, failed: 0 },
    { id: 'wa-06', timeLabel: '06:00', sent: 148, delivered: 144, read: 118, failed: 2 },
    { id: 'wa-08', timeLabel: '08:00', sent: 226, delivered: 221, read: 182, failed: 2 },
    { id: 'wa-10', timeLabel: '10:00', sent: 284, delivered: 277, read: 229, failed: 3 },
    { id: 'wa-12', timeLabel: '12:00', sent: 262, delivered: 255, read: 208, failed: 2 },
    { id: 'wa-14', timeLabel: '14:00', sent: 308, delivered: 302, read: 247, failed: 1 },
    { id: 'wa-16', timeLabel: '16:00', sent: 318, delivered: 310, read: 254, failed: 3 },
    { id: 'wa-18', timeLabel: '18:00', sent: 268, delivered: 261, read: 211, failed: 2 },
    { id: 'wa-20', timeLabel: '20:00', sent: 204, delivered: 198, read: 160, failed: 1 },
    { id: 'wa-22', timeLabel: '22:00', sent: 170, delivered: 165, read: 133, failed: 0 },
  ],
  '7d': [
    { id: 'wa-d1', timeLabel: 'Dec 03', sent: 2180, delivered: 2132, read: 1720, failed: 18 },
    { id: 'wa-d2', timeLabel: 'Dec 04', sent: 2340, delivered: 2291, read: 1854, failed: 15 },
    { id: 'wa-d3', timeLabel: 'Dec 05', sent: 2290, delivered: 2236, read: 1810, failed: 19 },
    { id: 'wa-d4', timeLabel: 'Dec 06', sent: 2460, delivered: 2410, read: 1945, failed: 14 },
    { id: 'wa-d5', timeLabel: 'Dec 07', sent: 2610, delivered: 2562, read: 2088, failed: 13 },
    { id: 'wa-d6', timeLabel: 'Dec 08', sent: 2580, delivered: 2533, read: 2029, failed: 15 },
    { id: 'wa-d7', timeLabel: 'Dec 09', sent: 2480, delivered: 2418, read: 1964, failed: 18 },
  ],
  '30d': [
    { id: 'wa-m1', timeLabel: 'Nov 12', sent: 5980, delivered: 5840, read: 4720, failed: 54 },
    { id: 'wa-m2', timeLabel: 'Nov 15', sent: 6320, delivered: 6180, read: 4990, failed: 49 },
    { id: 'wa-m3', timeLabel: 'Nov 18', sent: 6680, delivered: 6532, read: 5280, failed: 48 },
    { id: 'wa-m4', timeLabel: 'Nov 21', sent: 6540, delivered: 6398, read: 5190, failed: 44 },
    { id: 'wa-m5', timeLabel: 'Nov 24', sent: 7120, delivered: 6965, read: 5640, failed: 51 },
    { id: 'wa-m6', timeLabel: 'Nov 27', sent: 7040, delivered: 6890, read: 5580, failed: 46 },
    { id: 'wa-m7', timeLabel: 'Nov 30', sent: 7490, delivered: 7334, read: 5950, failed: 45 },
    { id: 'wa-m8', timeLabel: 'Dec 03', sent: 7780, delivered: 7612, read: 6190, failed: 43 },
    { id: 'wa-m9', timeLabel: 'Dec 06', sent: 8090, delivered: 7915, read: 6420, failed: 44 },
    { id: 'wa-m10', timeLabel: 'Dec 09', sent: 8240, delivered: 8046, read: 6530, failed: 44 },
  ],
};

/** Honest current workspace state: Meta Cloud API worker is not connected yet. */
export const PROVIDER_HEALTH_CHECKS: ProviderCheckItem[] = [
  {
    id: 'api',
    label: 'Meta Cloud API',
    statusLabel: 'Not connected',
    detail: 'Dedicated whatsapp-automation worker is not deployed or paired.',
    state: 'warning',
  },
  {
    id: 'phone',
    label: 'Phone Number ID',
    statusLabel: 'Not configured',
    detail: 'Assign a verified WhatsApp sender number inside workspace setup.',
    state: 'warning',
  },
  {
    id: 'business',
    label: 'Business Account (WABA)',
    statusLabel: 'Pending link',
    detail: 'Link a Meta Business portfolio before dispatching live templates.',
    state: 'neutral',
  },
  {
    id: 'webhook',
    label: 'Webhook Connectivity',
    statusLabel: 'Inactive · No events received',
    detail: 'Last webhook callback: none recorded in this workspace.',
    state: 'neutral',
  },
];

export const REMAINING_SETUP_STEPS: string[] = [
  'Connect WhatsApp Business Account (WABA) and verified sender Phone Number ID.',
  'Configure server-side Meta Cloud API credentials via @pathixo/configuration.',
  'Register and verify webhook callback endpoint for delivery status and inbound replies.',
  'Deploy and pair the whatsapp-automation queue worker with this workspace.',
];

export const WHATSAPP_TEMPLATES_FIXTURE: WhatsappTemplateItem[] = [
  {
    id: 'tpl-1',
    name: 'lead_acknowledgement_utility',
    category: 'UTILITY',
    language: 'en_US',
    status: 'Approved',
    bodyPreview:
      'Hi {{1}}, thanks for reaching out to {{2}}. An advisor will follow up shortly. Reply STOP to opt out.',
    updatedAt: '2026-12-08T14:20:00Z',
  },
  {
    id: 'tpl-2',
    name: 'appointment_reminder_24h',
    category: 'UTILITY',
    language: 'en_US',
    status: 'Approved',
    bodyPreview:
      'Reminder: your consultation with {{1}} is scheduled for {{2}} at {{3}}. Reply CONFIRM or RESCHEDULE.',
    updatedAt: '2026-12-07T09:15:00Z',
  },
  {
    id: 'tpl-3',
    name: 'invoice_payment_notice',
    category: 'UTILITY',
    language: 'en_US',
    status: 'Approved',
    bodyPreview:
      'Invoice {{1}} for {{2}} is due on {{3}}. View details in your client portal.',
    updatedAt: '2026-12-06T16:40:00Z',
  },
  {
    id: 'tpl-4',
    name: 'onboarding_document_request',
    category: 'UTILITY',
    language: 'en_US',
    status: 'Approved',
    bodyPreview:
      'Hi {{1}}, please upload your verification details before {{2}} so we can activate your workflow.',
    updatedAt: '2026-12-04T11:00:00Z',
  },
  {
    id: 'tpl-5',
    name: 'account_security_otp',
    category: 'AUTHENTICATION',
    language: 'en_US',
    status: 'Approved',
    bodyPreview: '{{1}} is your verification code. For your security, do not share this code.',
    updatedAt: '2026-12-02T08:30:00Z',
  },
  {
    id: 'tpl-6',
    name: 'quarterly_service_checkin',
    category: 'UTILITY',
    language: 'en_US',
    status: 'Pending',
    bodyPreview:
      'Hello {{1}}, we are reviewing your active automations for Q4. Would you like to schedule a check-in?',
    updatedAt: '2026-12-09T06:10:00Z',
  },
  {
    id: 'tpl-7',
    name: 'reengagement_followup_v1',
    category: 'MARKETING',
    language: 'en_US',
    status: 'Pending',
    bodyPreview:
      'Hi {{1}}, your saved inquiry is still open if you would like to continue.',
    updatedAt: '2026-12-08T19:05:00Z',
  },
  {
    id: 'tpl-8',
    name: 'legacy_promo_broadcast',
    category: 'MARKETING',
    language: 'en_US',
    status: 'Rejected',
    bodyPreview:
      'Flash offer ending soon! Reply NOW for details.',
    updatedAt: '2026-11-29T12:00:00Z',
  },
];

export const WHATSAPP_CONTACTS_FIXTURE: WhatsappContactsSummary = {
  total: 1840,
  optedIn: 1512,
  optedOut: 146,
  pending: 182,
};

export const WHATSAPP_RECENT_MESSAGES: WhatsappMessageRecord[] = [
  {
    id: 'msg-1',
    workflow: 'Inbound Lead Acknowledgement',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0142',
    templateName: 'lead_acknowledgement_utility',
    direction: 'Outbound',
    status: 'Read',
    timestamp: '2026-12-09T09:54:00Z',
    ageBucket: '24h',
    messageId: 'wamid_01jfa92k8m',
    correlationId: 'corr_8f2a19',
  },
  {
    id: 'msg-2',
    workflow: 'Appointment Reminder',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0118',
    templateName: 'appointment_reminder_24h',
    direction: 'Outbound',
    status: 'Delivered',
    timestamp: '2026-12-09T09:31:00Z',
    ageBucket: '24h',
    messageId: 'wamid_01jfa87q3r',
    correlationId: 'corr_5e9d11',
  },
  {
    id: 'msg-3',
    workflow: 'Inbound Customer Reply',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0164',
    templateName: null,
    direction: 'Inbound',
    status: 'Delivered',
    timestamp: '2026-12-09T08:45:00Z',
    ageBucket: '24h',
    messageId: 'wamid_01jfa61p2n',
    correlationId: 'corr_4b1c77',
  },
  {
    id: 'msg-4',
    workflow: 'Invoice Payment Notice',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0189',
    templateName: 'invoice_payment_notice',
    direction: 'Outbound',
    status: 'Failed',
    timestamp: '2026-12-09T07:22:00Z',
    ageBucket: '24h',
    messageId: 'wamid_01jfa34x9k',
    correlationId: 'corr_3a1f88',
    errorDetail: 'Opt-in consent expired or recipient opted out (STOP received).',
  },
  {
    id: 'msg-5',
    workflow: 'Onboarding Document Request',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0127',
    templateName: 'onboarding_document_request',
    direction: 'Outbound',
    status: 'Queued',
    timestamp: '2026-12-09T06:50:00Z',
    ageBucket: '24h',
    messageId: 'wamid_01jfa19z4b',
    correlationId: 'corr_9d4e21',
  },
  {
    id: 'msg-6',
    workflow: 'Inbound Lead Acknowledgement',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0153',
    templateName: 'lead_acknowledgement_utility',
    direction: 'Outbound',
    status: 'Sent',
    timestamp: '2026-12-09T04:12:00Z',
    ageBucket: '24h',
    messageId: 'wamid_01jf982m7t',
    correlationId: 'corr_2c7b15',
  },
  {
    id: 'msg-7',
    workflow: 'Appointment Reminder',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0171',
    templateName: 'appointment_reminder_24h',
    direction: 'Outbound',
    status: 'Read',
    timestamp: '2026-12-07T16:15:00Z',
    ageBucket: '7d',
    messageId: 'wamid_01jf610w8e',
    correlationId: 'corr_6a3f04',
  },
  {
    id: 'msg-8',
    workflow: 'Invoice Payment Notice',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0136',
    templateName: 'invoice_payment_notice',
    direction: 'Outbound',
    status: 'Delivered',
    timestamp: '2026-12-06T14:05:00Z',
    ageBucket: '7d',
    messageId: 'wamid_01jf408y1d',
    correlationId: 'corr_7c4b02',
  },
  {
    id: 'msg-9',
    workflow: 'Opt-out STOP Webhook',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0194',
    templateName: null,
    direction: 'Inbound',
    status: 'Delivered',
    timestamp: '2026-12-05T11:40:00Z',
    ageBucket: '7d',
    messageId: 'wamid_01jf204v6p',
    correlationId: 'corr_1e8a52',
  },
  {
    id: 'msg-10',
    workflow: 'Onboarding Document Request',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0108',
    templateName: 'onboarding_document_request',
    direction: 'Outbound',
    status: 'Failed',
    timestamp: '2026-12-04T09:18:00Z',
    ageBucket: '7d',
    messageId: 'wamid_01jf009n5s',
    correlationId: 'corr_0f5d39',
    errorDetail: 'Meta Cloud API parameter mismatch on template variable {{2}}.',
  },
  {
    id: 'msg-11',
    workflow: 'Inbound Lead Acknowledgement',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0179',
    templateName: 'lead_acknowledgement_utility',
    direction: 'Outbound',
    status: 'Read',
    timestamp: '2026-11-28T15:30:00Z',
    ageBucket: '30d',
    messageId: 'wamid_01jd812k0q',
    correlationId: 'corr_4d2a66',
  },
  {
    id: 'msg-12',
    workflow: 'Invoice Payment Notice',
    recipientMasked: '+1 (202) 555-01••',
    recipientTestFull: '+1 (202) 555-0112',
    templateName: 'invoice_payment_notice',
    direction: 'Outbound',
    status: 'Delivered',
    timestamp: '2026-11-19T12:10:00Z',
    ageBucket: '30d',
    messageId: 'wamid_01jc514h9l',
    correlationId: 'corr_9b1f08',
  },
];
