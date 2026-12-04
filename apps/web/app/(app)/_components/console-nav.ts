export type ConsoleNavGroup = 'primary' | 'automation' | 'management' | 'configuration';

export interface ConsoleNavItem {
  label: string;
  href: string;
  group: ConsoleNavGroup;
  id:
    | 'overview'
    | 'workflows'
    | 'whatsapp'
    | 'email'
    | 'ledger'
    | 'operations'
    | 'settings';
}

export const CONSOLE_NAV_GROUPS: { key: ConsoleNavGroup; label?: string }[] = [
  { key: 'primary' },
  { key: 'automation', label: 'Automation' },
  { key: 'management', label: 'Management' },
  { key: 'configuration', label: 'Configuration' },
];

export const CONSOLE_NAV_ITEMS: ConsoleNavItem[] = [
  { id: 'overview', label: 'Overview', href: '/workspace', group: 'primary' },
  { id: 'workflows', label: 'Workflows', href: '/workspace/workflows', group: 'automation' },
  { id: 'whatsapp', label: 'WhatsApp', href: '/workspace/whatsapp', group: 'automation' },
  { id: 'email', label: 'Email', href: '/workspace/email', group: 'automation' },
  { id: 'ledger', label: 'Ledger', href: '/workspace/ledger', group: 'management' },
  { id: 'operations', label: 'Operations', href: '/workspace/operations', group: 'management' },
  { id: 'settings', label: 'Settings', href: '/workspace/settings', group: 'configuration' },
];
