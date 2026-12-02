'use client';

import * as React from 'react';
import Link from 'next/link';
import { MarketingContainer } from './marketing-container';
import { MobileNav } from './mobile-nav';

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

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090A]';

export function MarketingHeader() {
  const [activeSection, setActiveSection] = React.useState<string>('');

  React.useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.href.replace('#', ''));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const intersectingMap = new Map<string, boolean>();
    let observer: IntersectionObserver | null = null;

    const createObserver = () => {
      observer?.disconnect();

      const topMargin = Math.round(window.innerHeight * 0.2);
      const bottomMargin = Math.round(window.innerHeight * 0.6);

      observer = new IntersectionObserver(
        (entries) => {
          let lastEnteringId: string | null = null;

          for (const entry of entries) {
            intersectingMap.set(entry.target.id, entry.isIntersecting);
            if (entry.isIntersecting) {
              lastEnteringId = entry.target.id;
            }
          }

          if (lastEnteringId) {
            setActiveSection(`#${lastEnteringId}`);
            return;
          }

          const remaining = sectionIds.find((id) => intersectingMap.get(id));
          setActiveSection(remaining ? `#${remaining}` : '');
        },
        {
          rootMargin: `-${topMargin}px 0px -${bottomMargin}px 0px`,
          threshold: 0,
        }
      );

      for (const el of elements) {
        observer.observe(el);
      }
    };

    createObserver();
    window.addEventListener('resize', createObserver);

    return () => {
      window.removeEventListener('resize', createObserver);
      observer?.disconnect();
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#1E2024] bg-[#08090A]/90 backdrop-blur-md">
      <MarketingContainer className="h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark: "Flow by Pathixo" */}
        <Link
          href="/"
          className={`flex items-center gap-2.5 min-h-[40px] px-1 -ml-1 rounded-md group transition-colors ${FOCUS_RING}`}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded bg-white text-[#08090A] font-bold text-xs tracking-tight transition-colors group-hover:bg-neutral-200">
            F
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-semibold tracking-tight text-white">
              Flow
            </span>
            <span className="text-xs font-medium text-[#747780] transition-colors group-hover:text-[#A0A2A8]">
              by Pathixo
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-6 lg:gap-8 xl:gap-10"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.label}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative inline-flex items-center min-h-[40px] px-1 text-sm font-medium transition-colors rounded-md ${FOCUS_RING} ${
                  isActive
                    ? 'text-white after:absolute after:bottom-1 after:left-1 after:right-1 after:h-[2px] after:rounded-full after:bg-white'
                    : 'text-[#A0A2A8] hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Actions & Mobile Nav */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className={`hidden sm:inline-flex items-center min-h-[40px] px-3 rounded-md text-sm font-medium text-[#A0A2A8] hover:text-white transition-colors ${FOCUS_RING}`}
          >
            Log in
          </Link>
          <a
            href="#cta"
            className={`hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 rounded-md bg-white text-[#08090A] text-sm font-semibold hover:bg-neutral-200 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.4)] ${FOCUS_RING}`}
          >
            Request assessment
          </a>
          <MobileNav links={NAV_LINKS} activeSection={activeSection} />
        </div>
      </MarketingContainer>
    </header>
  );
}
