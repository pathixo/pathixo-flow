export interface NavLinkItem {
  label: string;
  href: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Channels', href: '#channels' },
  { label: 'Workflows', href: '#workflows' },
  { label: 'Integrations', href: '#integrations' },
  { label: 'How we work', href: '#reliability' },
  { label: 'Contact', href: '#cta' },
];

export const MARKETING_FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090A]';
