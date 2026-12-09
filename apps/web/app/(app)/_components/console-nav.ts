export type ConsoleNavGroup = 'primary' | 'automation' | 'channels' | 'management';

export interface ConsoleNavItem {
  label: string;
  href: string;
  group: ConsoleNavGroup;
  badge?: string;
  id:
    | 'overview'
    | 'workflows'
    | 'executions'
    | 'whatsapp'
    | 'email'
    | 'contacts'
    | 'ledger'
    | 'operations'
    | 'settings';
}

export const CONSOLE_NAV_GROUPS: { key: ConsoleNavGroup; label?: string }[] = [
  { key: 'primary' },
  { key: 'automation', label: 'Automation' },
  { key: 'channels', label: 'Channels' },
  { key: 'management', label: 'Management' },
];

export const CONSOLE_NAV_ITEMS: ConsoleNavItem[] = [
  { id: 'overview', label: 'Overview', href: '/workspace', group: 'primary' },
  { id: 'workflows', label: 'Workflows', href: '/workspace/workflows', group: 'automation' },
  { id: 'executions', label: 'Executions', href: '/workspace/executions', group: 'automation' },
  { id: 'whatsapp', label: 'WhatsApp', href: '/workspace/whatsapp', group: 'channels' },
  { id: 'email', label: 'Email', href: '/workspace/email', group: 'channels', badge: 'Later' },
  { id: 'contacts', label: 'Contacts', href: '/workspace/contacts', group: 'management' },
  { id: 'ledger', label: 'Ledger & Usage', href: '/workspace/ledger', group: 'management' },
  { id: 'operations', label: 'Operations', href: '/workspace/operations', group: 'management' },
  { id: 'settings', label: 'Settings', href: '/workspace/settings', group: 'management' },
];
