import { downloadCsvFile } from './demo-storage';

export type LedgerRange = '7d' | '30d' | '90d';
export type LedgerChannel = 'WhatsApp' | 'Email';

export interface DailyUsagePoint {
  id: string;
  dateLabel: string;
  whatsappCount: number;
  emailCount: number;
  estimatedCostUsd: number;
}

export interface LedgerTransactionItem {
  id: string;
  dateIso: string;
  ageBucket: LedgerRange;
  serviceProvider: string;
  channel: LedgerChannel;
  usageType: string;
  quantity: number;
  estimatedUnitCostUsd: number;
  estimatedTotalUsd: number;
  status: 'Demo / Estimated' | 'Pending Reconciliation';
}

export interface BillingPeriodOverview {
  periodLabel: string;
  whatsappIncludedQuota: number;
  whatsappUsedDemo: number;
  emailIncludedQuota: number;
  emailUsedDemo: number;
  monthlyBudgetCapUsd: number;
  estimatedSpendUsd: number;
}

export const DAILY_USAGE_BY_RANGE: Record<LedgerRange, DailyUsagePoint[]> = {
  '7d': [
    { id: 'u-1', dateLabel: 'Dec 03', whatsappCount: 2132, emailCount: 410, estimatedCostUsd: 21.80 },
    { id: 'u-2', dateLabel: 'Dec 04', whatsappCount: 2291, emailCount: 455, estimatedCostUsd: 23.40 },
    { id: 'u-3', dateLabel: 'Dec 05', whatsappCount: 2236, emailCount: 390, estimatedCostUsd: 22.75 },
    { id: 'u-4', dateLabel: 'Dec 06', whatsappCount: 2410, emailCount: 510, estimatedCostUsd: 24.65 },
    { id: 'u-5', dateLabel: 'Dec 07', whatsappCount: 2562, emailCount: 480, estimatedCostUsd: 26.10 },
    { id: 'u-6', dateLabel: 'Dec 08', whatsappCount: 2533, emailCount: 525, estimatedCostUsd: 25.85 },
    { id: 'u-7', dateLabel: 'Dec 09', whatsappCount: 2418, emailCount: 492, estimatedCostUsd: 24.68 },
  ],
  '30d': [
    { id: 'u-m1', dateLabel: 'Nov 12', whatsappCount: 5840, emailCount: 1120, estimatedCostUsd: 59.52 },
    { id: 'u-m2', dateLabel: 'Nov 15', whatsappCount: 6180, emailCount: 1240, estimatedCostUsd: 63.04 },
    { id: 'u-m3', dateLabel: 'Nov 18', whatsappCount: 6532, emailCount: 1310, estimatedCostUsd: 66.63 },
    { id: 'u-m4', dateLabel: 'Nov 21', whatsappCount: 6398, emailCount: 1190, estimatedCostUsd: 65.17 },
    { id: 'u-m5', dateLabel: 'Nov 24', whatsappCount: 6965, emailCount: 1410, estimatedCostUsd: 71.06 },
    { id: 'u-m6', dateLabel: 'Nov 27', whatsappCount: 6890, emailCount: 1360, estimatedCostUsd: 70.26 },
    { id: 'u-m7', dateLabel: 'Nov 30', whatsappCount: 7334, emailCount: 1490, estimatedCostUsd: 74.83 },
    { id: 'u-m8', dateLabel: 'Dec 03', whatsappCount: 7612, emailCount: 1520, estimatedCostUsd: 77.64 },
    { id: 'u-m9', dateLabel: 'Dec 06', whatsappCount: 7915, emailCount: 1610, estimatedCostUsd: 80.76 },
    { id: 'u-m10', dateLabel: 'Dec 09', whatsappCount: 8046, emailCount: 1640, estimatedCostUsd: 82.10 },
  ],
  '90d': [
    { id: 'u-q1', dateLabel: 'Oct W1', whatsappCount: 14200, emailCount: 2900, estimatedCostUsd: 144.90 },
    { id: 'u-q2', dateLabel: 'Oct W3', whatsappCount: 15800, emailCount: 3150, estimatedCostUsd: 161.15 },
    { id: 'u-q3', dateLabel: 'Nov W1', whatsappCount: 17100, emailCount: 3420, estimatedCostUsd: 174.42 },
    { id: 'u-q4', dateLabel: 'Nov W3', whatsappCount: 19400, emailCount: 3880, estimatedCostUsd: 197.88 },
    { id: 'u-q5', dateLabel: 'Dec W1', whatsappCount: 21800, emailCount: 4210, estimatedCostUsd: 222.21 },
  ],
};

/** Parameterized demo preview rates — non-Meta placeholders pending @pathixo/billing-core. */
export const LEDGER_TRANSACTIONS_FIXTURE: LedgerTransactionItem[] = [
  {
    id: 'txn_demo_901',
    dateIso: '2026-12-09T09:00:00Z',
    ageBucket: '7d',
    serviceProvider: 'Meta Cloud API (Preview)',
    channel: 'WhatsApp',
    usageType: 'Utility Template Batch',
    quantity: 2418,
    estimatedUnitCostUsd: 0.0100,
    estimatedTotalUsd: 24.18,
    status: 'Demo / Estimated',
  },
  {
    id: 'txn_demo_902',
    dateIso: '2026-12-09T09:00:00Z',
    ageBucket: '7d',
    serviceProvider: 'Amazon SES / Resend (Preview)',
    channel: 'Email',
    usageType: 'Transactional Digest Batch',
    quantity: 492,
    estimatedUnitCostUsd: 0.0010,
    estimatedTotalUsd: 0.49,
    status: 'Demo / Estimated',
  },
  {
    id: 'txn_demo_903',
    dateIso: '2026-12-08T09:00:00Z',
    ageBucket: '7d',
    serviceProvider: 'Meta Cloud API (Preview)',
    channel: 'WhatsApp',
    usageType: 'Utility Template Batch',
    quantity: 2533,
    estimatedUnitCostUsd: 0.0100,
    estimatedTotalUsd: 25.33,
    status: 'Demo / Estimated',
  },
  {
    id: 'txn_demo_904',
    dateIso: '2026-12-07T09:00:00Z',
    ageBucket: '7d',
    serviceProvider: 'Meta Cloud API (Preview)',
    channel: 'WhatsApp',
    usageType: 'Authentication OTP Batch',
    quantity: 410,
    estimatedUnitCostUsd: 0.0090,
    estimatedTotalUsd: 3.69,
    status: 'Pending Reconciliation',
  },
  {
    id: 'txn_demo_905',
    dateIso: '2026-12-06T09:00:00Z',
    ageBucket: '7d',
    serviceProvider: 'Amazon SES / Resend (Preview)',
    channel: 'Email',
    usageType: 'Onboarding Preview Batch',
    quantity: 510,
    estimatedUnitCostUsd: 0.0010,
    estimatedTotalUsd: 0.51,
    status: 'Demo / Estimated',
  },
  {
    id: 'txn_demo_906',
    dateIso: '2026-11-28T09:00:00Z',
    ageBucket: '30d',
    serviceProvider: 'Meta Cloud API (Preview)',
    channel: 'WhatsApp',
    usageType: 'Utility Template Batch',
    quantity: 6890,
    estimatedUnitCostUsd: 0.0100,
    estimatedTotalUsd: 68.90,
    status: 'Demo / Estimated',
  },
  {
    id: 'txn_demo_907',
    dateIso: '2026-11-21T09:00:00Z',
    ageBucket: '30d',
    serviceProvider: 'Amazon SES / Resend (Preview)',
    channel: 'Email',
    usageType: 'Monthly Summary Preview',
    quantity: 1190,
    estimatedUnitCostUsd: 0.0010,
    estimatedTotalUsd: 1.19,
    status: 'Demo / Estimated',
  },
  {
    id: 'txn_demo_908',
    dateIso: '2026-10-15T09:00:00Z',
    ageBucket: '90d',
    serviceProvider: 'Meta Cloud API (Preview)',
    channel: 'WhatsApp',
    usageType: 'Archive Period Preview',
    quantity: 15800,
    estimatedUnitCostUsd: 0.0100,
    estimatedTotalUsd: 158.00,
    status: 'Pending Reconciliation',
  },
];

export const BILLING_OVERVIEW_FIXTURE: BillingPeriodOverview = {
  periodLabel: 'Dec 01 – Dec 31, 2026 (Demo Period)',
  whatsappIncludedQuota: 100000,
  whatsappUsedDemo: 69712,
  emailIncludedQuota: 50000,
  emailUsedDemo: 13890,
  monthlyBudgetCapUsd: 1000,
  estimatedSpendUsd: 711.01,
};

export const ledgerService = {
  exportCsv(items: LedgerTransactionItem[]): void {
    downloadCsvFile(
      'pathixo-ledger-demo-estimate.csv',
      [
        'Transaction ID',
        'Date (UTC)',
        'Provider',
        'Channel',
        'Usage Type',
        'Quantity',
        'Estimated Unit Cost (USD)',
        'Estimated Total (USD)',
        'Status',
      ],
      items.map((item) => [
        item.id,
        item.dateIso,
        item.serviceProvider,
        item.channel,
        item.usageType,
        item.quantity,
        item.estimatedUnitCostUsd.toFixed(4),
        item.estimatedTotalUsd.toFixed(2),
        item.status,
      ])
    );
  },
};
