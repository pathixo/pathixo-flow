import {
  clearSessionState,
  readSessionState,
  writeSessionState,
} from './demo-storage';

export interface EmailActivityPoint {
  id: string;
  label: string;
  delivered: number;
  opened: number;
  failed: number;
}

export interface EmailTemplateItem {
  id: string;
  name: string;
  subject: string;
  category: 'Onboarding' | 'Billing' | 'Feedback';
  status: 'Approved' | 'Draft';
  bodyPreview: string;
  updatedAt: string;
}

export interface EmailActivityRecord {
  id: string;
  recipient: string;
  subject: string;
  workflowName: string;
  status: 'Delivered' | 'Opened' | 'Failed' | 'Queued';
  timestamp: string;
  detailNote: string;
}

export interface EmailTemplateInput {
  name: string;
  subject: string;
  category: 'Onboarding' | 'Billing' | 'Feedback';
  status: 'Approved' | 'Draft';
  bodyPreview: string;
}

const STORAGE_KEY = 'pathixo_demo_email_templates_v1';

export const EMAIL_ACTIVITY_SERIES: EmailActivityPoint[] = [
  { id: 'em-1', label: 'Dec 03', delivered: 410, opened: 262, failed: 3 },
  { id: 'em-2', label: 'Dec 04', delivered: 455, opened: 294, failed: 2 },
  { id: 'em-3', label: 'Dec 05', delivered: 390, opened: 248, failed: 4 },
  { id: 'em-4', label: 'Dec 06', delivered: 510, opened: 331, failed: 3 },
  { id: 'em-5', label: 'Dec 07', delivered: 480, opened: 308, failed: 2 },
  { id: 'em-6', label: 'Dec 08', delivered: 525, opened: 342, failed: 2 },
  { id: 'em-7', label: 'Dec 09', delivered: 492, opened: 318, failed: 3 },
];

export const SEEDED_EMAIL_TEMPLATES: EmailTemplateItem[] = [
  {
    id: 'etpl-1',
    name: 'welcome_onboarding_email',
    subject: 'Welcome to {{workspace_name}} — getting started',
    category: 'Onboarding',
    status: 'Approved',
    bodyPreview:
      'Hi {{first_name}}, your workspace is provisioned. Review your notification preferences or reply if you need assistance.',
    updatedAt: '2026-12-07T11:20:00Z',
  },
  {
    id: 'etpl-2',
    name: 'invoice_receipt_email',
    subject: 'Receipt for invoice {{invoice_number}}',
    category: 'Billing',
    status: 'Approved',
    bodyPreview:
      'Hello {{first_name}}, attached is the confirmation summary for invoice {{invoice_number}}.',
    updatedAt: '2026-12-05T15:10:00Z',
  },
  {
    id: 'etpl-3',
    name: 'csat_feedback_prompt',
    subject: 'How did your recent session go?',
    category: 'Feedback',
    status: 'Draft',
    bodyPreview:
      'Hi {{first_name}}, we would appreciate 30 seconds of feedback regarding your recent automation support request.',
    updatedAt: '2026-12-03T09:40:00Z',
  },
];

export const RECENT_EMAIL_ACTIVITY_FIXTURE: EmailActivityRecord[] = [
  {
    id: 'mail-1',
    recipient: 'alex.rivera@example.com',
    subject: 'Welcome to Acme Retail — getting started',
    workflowName: 'Customer Welcome Message',
    status: 'Opened',
    timestamp: '2026-12-09T09:12:00Z',
    detailNote: 'Demo preview event — opened cleanly in simulation.',
  },
  {
    id: 'mail-2',
    recipient: 'priya.nair@example.com',
    subject: 'Receipt for invoice INV-4821',
    workflowName: 'Invoice Payment Reminder',
    status: 'Delivered',
    timestamp: '2026-12-09T08:40:00Z',
    detailNote: 'Demo preview delivery record.',
  },
  {
    id: 'mail-3',
    recipient: 'devon.brooks@example.com',
    subject: 'Welcome to Acme Retail — getting started',
    workflowName: 'Customer Welcome Message',
    status: 'Failed',
    timestamp: '2026-12-06T14:05:00Z',
    detailNote: 'Email service (Amazon SES / Resend) not connected yet.',
  },
  {
    id: 'mail-4',
    recipient: 'nadia.almansoor@example.com',
    subject: 'How did your recent session go?',
    workflowName: 'Feedback Collection',
    status: 'Queued',
    timestamp: '2026-12-05T10:05:00Z',
    detailNote: 'Awaiting Phase 2 email worker deployment.',
  },
];

export const emailService = {
  loadTemplates(): EmailTemplateItem[] {
    return readSessionState<EmailTemplateItem[]>(
      STORAGE_KEY,
      SEEDED_EMAIL_TEMPLATES
    );
  },

  createTemplate(
    items: EmailTemplateItem[],
    input: EmailTemplateInput
  ): EmailTemplateItem[] {
    const created: EmailTemplateItem = {
      id: `etpl-${Date.now().toString(36)}`,
      name: input.name.trim(),
      subject: input.subject.trim(),
      category: input.category,
      status: input.status,
      bodyPreview: input.bodyPreview.trim(),
      updatedAt: new Date().toISOString(),
    };
    const next = [created, ...items];
    writeSessionState(STORAGE_KEY, next);
    return next;
  },

  updateTemplate(
    items: EmailTemplateItem[],
    id: string,
    input: EmailTemplateInput
  ): EmailTemplateItem[] {
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            name: input.name.trim(),
            subject: input.subject.trim(),
            category: input.category,
            status: input.status,
            bodyPreview: input.bodyPreview.trim(),
            updatedAt: new Date().toISOString(),
          }
        : item
    );
    writeSessionState(STORAGE_KEY, next);
    return next;
  },

  resetTemplates(): EmailTemplateItem[] {
    clearSessionState(STORAGE_KEY);
    return SEEDED_EMAIL_TEMPLATES;
  },
};
