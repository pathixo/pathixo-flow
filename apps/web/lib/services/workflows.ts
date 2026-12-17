import {
  clearSessionState,
  readSessionState,
  writeSessionState,
} from './demo-storage';

export type WorkflowChannel = 'WhatsApp' | 'Email';
export type WorkflowTriggerType =
  | 'Webhook Event'
  | 'Lead Form Submitted'
  | 'Order Created'
  | 'Scheduled Cron'
  | 'Manual Trigger';
export type WorkflowStatus = 'Active' | 'Draft' | 'Paused' | 'Archived';
export type WorkflowLastRunState = 'Succeeded' | 'Failed' | 'None';

export interface WorkflowItem {
  id: string;
  name: string;
  description: string;
  channel: WorkflowChannel;
  triggerType: WorkflowTriggerType;
  status: WorkflowStatus;
  lastModifiedAt: string;
  lastExecutionAt: string | null;
  lastRunState: WorkflowLastRunState;
  templateName: string;
  conditionSummary: string;
  delaySummary: string;
  executionCount24h: number;
}

export interface WorkflowStarterTemplate {
  id: string;
  name: string;
  description: string;
  channel: WorkflowChannel;
  triggerType: WorkflowTriggerType;
  templateName: string;
  conditionSummary: string;
  delaySummary: string;
}

export interface WorkflowSaveInput {
  name: string;
  description: string;
  channel: WorkflowChannel;
  triggerType: WorkflowTriggerType;
  templateName: string;
  conditionSummary: string;
  delaySummary: string;
  status: WorkflowStatus;
}

const STORAGE_KEY = 'pathixo_demo_workflows_v1';

export const SEEDED_WORKFLOWS: WorkflowItem[] = [
  {
    id: 'wf-inbound-lead',
    name: 'Inbound Lead Acknowledgement',
    description:
      'Sends an approved Meta utility template within 5 seconds of lead capture when WhatsApp consent is verified.',
    channel: 'WhatsApp',
    triggerType: 'Lead Form Submitted',
    status: 'Active',
    lastModifiedAt: '2026-12-09T09:10:00Z',
    lastExecutionAt: '2026-12-09T09:54:00Z',
    lastRunState: 'Succeeded',
    templateName: 'lead_acknowledgement_utility',
    conditionSummary: 'whatsapp_consent == opted_in && source != duplicate',
    delaySummary: 'Immediate (0m delay)',
    executionCount24h: 412,
  },
  {
    id: 'wf-order-confirm',
    name: 'Order Confirmation',
    description:
      'Dispatches instant order confirmation with correlation reference and receipt link after payment capture.',
    channel: 'WhatsApp',
    triggerType: 'Order Created',
    status: 'Active',
    lastModifiedAt: '2026-12-08T18:20:00Z',
    lastExecutionAt: '2026-12-09T09:31:00Z',
    lastRunState: 'Succeeded',
    templateName: 'order_confirmation_utility',
    conditionSummary: 'payment_status == captured && opt_out == false',
    delaySummary: 'Immediate (0m delay)',
    executionCount24h: 318,
  },
  {
    id: 'wf-payment-reminder',
    name: 'Payment Reminder',
    description:
      'Sends scheduled invoice reminder 24h before due date and escalates failed dispatches cleanly.',
    channel: 'WhatsApp',
    triggerType: 'Scheduled Cron',
    status: 'Active',
    lastModifiedAt: '2026-12-07T14:40:00Z',
    lastExecutionAt: '2026-12-09T07:22:00Z',
    lastRunState: 'Failed',
    templateName: 'invoice_payment_notice',
    conditionSummary: 'invoice_state == open && due_in_hours <= 24',
    delaySummary: 'Daily at 09:00 UTC',
    executionCount24h: 196,
  },
  {
    id: 'wf-appointment-followup',
    name: 'Appointment Follow-up',
    description:
      'Sends confirmation and reschedule instructions 24 hours prior to booked consultation.',
    channel: 'WhatsApp',
    triggerType: 'Scheduled Cron',
    status: 'Active',
    lastModifiedAt: '2026-12-06T11:15:00Z',
    lastExecutionAt: '2026-12-09T08:15:00Z',
    lastRunState: 'Succeeded',
    templateName: 'appointment_reminder_24h',
    conditionSummary: 'booking_status == confirmed',
    delaySummary: '24h before event time',
    executionCount24h: 244,
  },
  {
    id: 'wf-customer-welcome',
    name: 'Customer Welcome Message',
    description:
      'Email onboarding sequence scheduled for Phase 2 email-automation rollout (Resend / SES).',
    channel: 'Email',
    triggerType: 'Webhook Event',
    status: 'Draft',
    lastModifiedAt: '2026-12-05T16:00:00Z',
    lastExecutionAt: null,
    lastRunState: 'None',
    templateName: 'welcome_onboarding_email',
    conditionSummary: 'email_consent == opted_in',
    delaySummary: '5m delay after signup',
    executionCount24h: 0,
  },
  {
    id: 'wf-abandoned-cart',
    name: 'Abandoned Cart Reminder',
    description:
      'Follows up on incomplete checkouts via opted-in WhatsApp thread after 2 hours of inactivity.',
    channel: 'WhatsApp',
    triggerType: 'Webhook Event',
    status: 'Paused',
    lastModifiedAt: '2026-12-03T09:45:00Z',
    lastExecutionAt: '2026-12-02T17:12:00Z',
    lastRunState: 'Failed',
    templateName: 'checkout_recovery_notice',
    conditionSummary: 'cart_value > 0 && checkout_completed == false',
    delaySummary: '2h delay after cart idle',
    executionCount24h: 0,
  },
  {
    id: 'wf-feedback-collection',
    name: 'Feedback Collection',
    description:
      'Requests short post-resolution CSAT rating after ticket closure.',
    channel: 'Email',
    triggerType: 'Manual Trigger',
    status: 'Archived',
    lastModifiedAt: '2026-11-21T13:30:00Z',
    lastExecutionAt: '2026-11-20T10:05:00Z',
    lastRunState: 'Succeeded',
    templateName: 'csat_feedback_prompt',
    conditionSummary: 'ticket_status == closed',
    delaySummary: '1h after ticket closure',
    executionCount24h: 0,
  },
];

export const WORKFLOW_STARTER_TEMPLATES: WorkflowStarterTemplate[] = [
  {
    id: 'tpl-lead-ack',
    name: 'Instant Lead Response',
    description:
      'Acknowledge new web leads on WhatsApp within seconds while checking consent and idempotency keys.',
    channel: 'WhatsApp',
    triggerType: 'Lead Form Submitted',
    templateName: 'lead_acknowledgement_utility',
    conditionSummary: 'whatsapp_consent == opted_in',
    delaySummary: 'Immediate (0m delay)',
  },
  {
    id: 'tpl-invoice-nudge',
    name: 'Scheduled Invoice Nudge',
    description:
      'Notify billing contacts before invoice due date with a pre-approved utility template.',
    channel: 'WhatsApp',
    triggerType: 'Scheduled Cron',
    templateName: 'invoice_payment_notice',
    conditionSummary: 'invoice_state == open',
    delaySummary: '24h before due date',
  },
  {
    id: 'tpl-onboarding-email',
    name: 'Account Activation Digest',
    description:
      'Structured Email template starter reserved for the upcoming Email automation service.',
    channel: 'Email',
    triggerType: 'Webhook Event',
    templateName: 'welcome_onboarding_email',
    conditionSummary: 'email_consent == opted_in',
    delaySummary: '10m after provisioning',
  },
];

export const workflowService = {
  load(): WorkflowItem[] {
    return readSessionState<WorkflowItem[]>(STORAGE_KEY, SEEDED_WORKFLOWS);
  },

  saveAll(items: WorkflowItem[]): WorkflowItem[] {
    writeSessionState(STORAGE_KEY, items);
    return items;
  },

  create(items: WorkflowItem[], input: WorkflowSaveInput): WorkflowItem[] {
    const nowIso = new Date().toISOString();
    const created: WorkflowItem = {
      id: `wf-${Date.now().toString(36)}`,
      name: input.name.trim(),
      description: input.description.trim(),
      channel: input.channel,
      triggerType: input.triggerType,
      status: input.status,
      lastModifiedAt: nowIso,
      lastExecutionAt: null,
      lastRunState: 'None',
      templateName: input.templateName.trim() || 'default_template',
      conditionSummary: input.conditionSummary.trim() || 'Always run',
      delaySummary: input.delaySummary.trim() || 'Immediate (0m delay)',
      executionCount24h: 0,
    };
    return workflowService.saveAll([created, ...items]);
  },

  update(
    items: WorkflowItem[],
    id: string,
    input: WorkflowSaveInput
  ): WorkflowItem[] {
    const nowIso = new Date().toISOString();
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            name: input.name.trim(),
            description: input.description.trim(),
            channel: input.channel,
            triggerType: input.triggerType,
            templateName: input.templateName.trim() || item.templateName,
            conditionSummary:
              input.conditionSummary.trim() || item.conditionSummary,
            delaySummary: input.delaySummary.trim() || item.delaySummary,
            status: input.status,
            lastModifiedAt: nowIso,
          }
        : item
    );
    return workflowService.saveAll(next);
  },

  duplicate(items: WorkflowItem[], id: string): WorkflowItem[] {
    const source = items.find((item) => item.id === id);
    if (!source) return items;
    const nowIso = new Date().toISOString();
    const copy: WorkflowItem = {
      ...source,
      id: `wf-${Date.now().toString(36)}`,
      name: `${source.name} (Copy)`,
      status: 'Draft',
      lastModifiedAt: nowIso,
      lastExecutionAt: null,
      lastRunState: 'None',
      executionCount24h: 0,
    };
    return workflowService.saveAll([copy, ...items]);
  },

  setStatus(
    items: WorkflowItem[],
    id: string,
    status: WorkflowStatus
  ): WorkflowItem[] {
    const nowIso = new Date().toISOString();
    const next = items.map((item) =>
      item.id === id ? { ...item, status, lastModifiedAt: nowIso } : item
    );
    return workflowService.saveAll(next);
  },

  remove(items: WorkflowItem[], id: string): WorkflowItem[] {
    return workflowService.saveAll(items.filter((item) => item.id !== id));
  },

  reset(): WorkflowItem[] {
    clearSessionState(STORAGE_KEY);
    return SEEDED_WORKFLOWS;
  },
};
