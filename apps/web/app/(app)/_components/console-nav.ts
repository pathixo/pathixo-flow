export interface ConsoleNavItem {
  label: string;
  href: string;
  id:
    | 'overview'
    | 'workflows'
    | 'whatsapp'
    | 'email'
    | 'ledger'
    | 'operations'
    | 'settings';
}

export const CONSOLE_NAV_ITEMS: ConsoleNavItem[] = [
  { id: 'overview', label: 'Overview', href: '/workspace' },
  { id: 'workflows', label: 'Workflows', href: '/workspace/workflows' },
  { id: 'whatsapp', label: 'WhatsApp', href: '/workspace/whatsapp' },
  { id: 'email', label: 'Email', href: '/workspace/email' },
  { id: 'ledger', label: 'Ledger', href: '/workspace/ledger' },
  { id: 'operations', label: 'Operations', href: '/workspace/operations' },
  { id: 'settings', label: 'Settings', href: '/workspace/settings' },
];
