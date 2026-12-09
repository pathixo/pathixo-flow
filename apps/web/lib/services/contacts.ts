import {
  clearSessionState,
  downloadCsvFile,
  readSessionState,
  writeSessionState,
} from './demo-storage';

export type ConsentStatus = 'opted_in' | 'opted_out' | 'pending';

export interface ContactHistoryItem {
  id: string;
  channel: 'WhatsApp' | 'Email';
  summary: string;
  status: string;
  timestamp: string;
}

export interface ContactItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  tags: string[];
  whatsappConsent: ConsentStatus;
  emailConsent: ConsentStatus;
  createdAt: string;
  ageBucket: '7d' | '30d' | 'older';
  associatedWorkflows: string[];
  recentMessages: ContactHistoryItem[];
  recentExecutions: string[];
}

export interface ContactSaveInput {
  name: string;
  phone: string;
  email: string;
  tags: string[];
  whatsappConsent: ConsentStatus;
  emailConsent: ConsentStatus;
}

const STORAGE_KEY = 'pathixo_demo_contacts_v1';

let contactIdSeq = 0;

function generateContactId(prefix: string): string {
  contactIdSeq += 1;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${contactIdSeq}`;
}

export const SEEDED_CONTACTS: ContactItem[] = [
  {
    id: 'cnt-1',
    name: 'Alex Rivera',
    phone: '+1 (202) 555-0142',
    email: 'alex.rivera@example.com',
    tags: ['inbound-lead', 'enterprise'],
    whatsappConsent: 'opted_in',
    emailConsent: 'opted_in',
    createdAt: '2026-12-08T11:20:00Z',
    ageBucket: '7d',
    associatedWorkflows: ['Inbound Lead Acknowledgement', 'Order Confirmation'],
    recentMessages: [
      {
        id: 'm1',
        channel: 'WhatsApp',
        summary: 'lead_acknowledgement_utility (Read)',
        status: 'Read',
        timestamp: '2026-12-09T09:54:00Z',
      },
    ],
    recentExecutions: ['exec_01jf9a12b'],
  },
  {
    id: 'cnt-2',
    name: 'Priya Nair',
    phone: '+1 (202) 555-0118',
    email: 'priya.nair@example.com',
    tags: ['customer', 'retail'],
    whatsappConsent: 'opted_in',
    emailConsent: 'pending',
    createdAt: '2026-12-06T09:15:00Z',
    ageBucket: '7d',
    associatedWorkflows: ['Order Confirmation', 'Appointment Follow-up'],
    recentMessages: [
      {
        id: 'm2',
        channel: 'WhatsApp',
        summary: 'order_confirmation_utility (Delivered)',
        status: 'Delivered',
        timestamp: '2026-12-09T09:31:00Z',
      },
    ],
    recentExecutions: ['exec_01jf98e04'],
  },
  {
    id: 'cnt-3',
    name: 'Jordan Lee',
    phone: '+1 (202) 555-0189',
    email: 'jordan.lee@example.com',
    tags: ['billing', 'suppressed'],
    whatsappConsent: 'opted_out',
    emailConsent: 'opted_in',
    createdAt: '2026-11-28T14:40:00Z',
    ageBucket: '30d',
    associatedWorkflows: ['Payment Reminder'],
    recentMessages: [
      {
        id: 'm3',
        channel: 'WhatsApp',
        summary: 'Opt-out STOP keyword processed',
        status: 'Suppressed',
        timestamp: '2026-12-09T07:22:00Z',
      },
    ],
    recentExecutions: ['exec_01jf95c71'],
  },
  {
    id: 'cnt-4',
    name: 'Samira Patel',
    phone: '+1 (202) 555-0127',
    email: 'samira.patel@example.com',
    tags: ['consultation', 'priority'],
    whatsappConsent: 'opted_in',
    emailConsent: 'opted_in',
    createdAt: '2026-12-04T16:10:00Z',
    ageBucket: '7d',
    associatedWorkflows: ['Appointment Follow-up'],
    recentMessages: [
      {
        id: 'm4',
        channel: 'WhatsApp',
        summary: 'appointment_reminder_24h (Queued)',
        status: 'Queued',
        timestamp: '2026-12-09T06:50:00Z',
      },
    ],
    recentExecutions: ['exec_01jf93b19'],
  },
  {
    id: 'cnt-5',
    name: 'Marcus Chen',
    phone: '+1 (202) 555-0153',
    email: 'marcus.chen@example.com',
    tags: ['partner-lead'],
    whatsappConsent: 'opted_in',
    emailConsent: 'opted_out',
    createdAt: '2026-12-03T08:05:00Z',
    ageBucket: '7d',
    associatedWorkflows: ['Inbound Lead Acknowledgement'],
    recentMessages: [],
    recentExecutions: ['exec_01jf90d44'],
  },
  {
    id: 'cnt-6',
    name: 'Elena Rostova',
    phone: '+1 (202) 555-0171',
    email: 'elena.rostova@example.com',
    tags: ['customer'],
    whatsappConsent: 'opted_in',
    emailConsent: 'opted_in',
    createdAt: '2026-11-24T13:50:00Z',
    ageBucket: '30d',
    associatedWorkflows: ['Order Confirmation'],
    recentMessages: [
      {
        id: 'm5',
        channel: 'WhatsApp',
        summary: 'order_confirmation_utility (Delivered)',
        status: 'Delivered',
        timestamp: '2026-12-07T16:15:00Z',
      },
    ],
    recentExecutions: ['exec_01jf610w8'],
  },
  {
    id: 'cnt-7',
    name: 'Devon Brooks',
    phone: '+1 (202) 555-0136',
    email: 'devon.brooks@example.com',
    tags: ['onboarding'],
    whatsappConsent: 'pending',
    emailConsent: 'opted_in',
    createdAt: '2026-11-18T10:30:00Z',
    ageBucket: '30d',
    associatedWorkflows: ['Customer Welcome Message'],
    recentMessages: [
      {
        id: 'm6',
        channel: 'Email',
        summary: 'welcome_onboarding_email (Provider pending)',
        status: 'Failed',
        timestamp: '2026-12-06T14:05:00Z',
      },
    ],
    recentExecutions: ['exec_01jf408y1'],
  },
  {
    id: 'cnt-8',
    name: 'Hannah Kim',
    phone: '+1 (202) 555-0108',
    email: 'hannah.kim@example.com',
    tags: ['checkout'],
    whatsappConsent: 'opted_out',
    emailConsent: 'opted_out',
    createdAt: '2026-10-14T15:00:00Z',
    ageBucket: 'older',
    associatedWorkflows: ['Abandoned Cart Reminder'],
    recentMessages: [],
    recentExecutions: ['exec_01jf009n5'],
  },
];

export const contactService = {
  load(): ContactItem[] {
    return readSessionState<ContactItem[]>(STORAGE_KEY, SEEDED_CONTACTS);
  },

  saveAll(items: ContactItem[]): ContactItem[] {
    writeSessionState(STORAGE_KEY, items);
    return items;
  },

  create(items: ContactItem[], input: ContactSaveInput): ContactItem[] {
    const nowIso = new Date().toISOString();
    const created: ContactItem = {
      id: generateContactId('cnt'),
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      tags: input.tags,
      whatsappConsent: input.whatsappConsent,
      emailConsent: input.emailConsent,
      createdAt: nowIso,
      ageBucket: '7d',
      associatedWorkflows: [],
      recentMessages: [],
      recentExecutions: [],
    };
    return contactService.saveAll([created, ...items]);
  },

  update(
    items: ContactItem[],
    id: string,
    input: ContactSaveInput
  ): ContactItem[] {
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            name: input.name.trim(),
            phone: input.phone.trim(),
            email: input.email.trim(),
            tags: input.tags,
            whatsappConsent: input.whatsappConsent,
            emailConsent: input.emailConsent,
          }
        : item
    );
    return contactService.saveAll(next);
  },

  importRows(items: ContactItem[], inputs: ContactSaveInput[]): ContactItem[] {
    const nowIso = new Date().toISOString();
    const additions: ContactItem[] = inputs.map((input) => ({
      id: generateContactId('cnt-imp'),
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      tags: input.tags,
      whatsappConsent: input.whatsappConsent,
      emailConsent: input.emailConsent,
      createdAt: nowIso,
      ageBucket: '7d',
      associatedWorkflows: [],
      recentMessages: [],
      recentExecutions: [],
    }));
    return contactService.saveAll([...additions, ...items]);
  },

  remove(items: ContactItem[], id: string): ContactItem[] {
    return contactService.saveAll(items.filter((item) => item.id !== id));
  },

  exportCsv(items: ContactItem[]): void {
    downloadCsvFile(
      'pathixo-contacts-fixture.csv',
      [
        'Contact ID',
        'Name',
        'Phone',
        'Email',
        'Tags',
        'WhatsApp Consent',
        'Email Consent',
        'Created At (UTC)',
      ],
      items.map((item) => [
        item.id,
        item.name,
        item.phone,
        item.email,
        item.tags.join(';'),
        item.whatsappConsent,
        item.emailConsent,
        item.createdAt,
      ])
    );
  },

  reset(): ContactItem[] {
    clearSessionState(STORAGE_KEY);
    return SEEDED_CONTACTS;
  },
};
