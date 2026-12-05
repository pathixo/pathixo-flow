import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MarketingContainer } from './marketing-container';
import { MobileNav } from './mobile-nav';

const NAV_LINKS = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Channels', href: '#channels' },
  { label: 'Workflows', href: '#workflows' },
  { label: 'Integrations', href: '#integrations' },
  { label: 'How we work', href: '#reliability' },
  { label: 'Contact', href: '#cta' },
];

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#1E2024] bg-[#08090A]/90 backdrop-blur-md">
      <MarketingContainer className="h-16 flex items-center justify-between">
        {/* Brand Wordmark: "Flow by Pathixo" */}
        <Link href="/" className="flex items-center gap-2 group">
          <Image
            src="/pathixo-logo.svg"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded"
            priority
          />
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-semibold tracking-tight text-white">
              Flow
            </span>
            <span className="text-[11px] font-medium text-[#747780]">
              by Pathixo
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Desktop Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs font-medium text-[#A0A2A8] hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions & Mobile Nav */}
        <div className="flex items-center gap-3">
          {/* TODO: Remove temporary /workspace shortcut once /login is implemented */}
          <Link
            href="/workspace"
            className="hidden sm:inline-flex items-center h-8 px-3 rounded-md border border-[#25272B] bg-[#101113] text-xs font-medium text-white hover:bg-[#1B1D21] transition-colors"
          >
            Console
          </Link>
          <Link
            href="/login"
            className="hidden sm:inline-flex text-xs font-medium text-[#A0A2A8] hover:text-white transition-colors px-2 py-1.5"
          >
            Log in
          </Link>
          <a href="#cta" className="hidden sm:inline-flex">
            <button
              type="button"
              className="h-8 px-3.5 rounded-md bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors shadow-sm"
            >
              Request assessment
            </button>
          </a>
          <MobileNav />
        </div>
      </MarketingContainer>
    </header>
  );
}
