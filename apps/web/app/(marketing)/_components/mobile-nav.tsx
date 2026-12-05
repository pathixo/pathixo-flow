'use client';

import * as React from 'react';
import Link from 'next/link';
import { Menu, ArrowRight } from 'lucide-react';
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@pathixo/ui';
import { MARKETING_FOCUS_RING, type NavLinkItem } from './nav-links';

interface MobileNavProps {
  links: NavLinkItem[];
  activeSection?: string;
}

export function MobileNav({ links, activeSection = '' }: MobileNavProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="md:hidden">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <button
            type="button"
            className={`flex h-10 w-10 items-center justify-center rounded-md border border-[#25272B] bg-[#101113] text-[#A0A2A8] hover:text-white transition-colors ${MARKETING_FOCUS_RING}`}
            aria-label="Open mobile navigation menu"
            aria-expanded={open}
            aria-controls="mobile-navigation-drawer"
          >
            <Menu className="h-4 w-4" />
          </button>
        </DrawerTrigger>
        <DrawerContent
          id="mobile-navigation-drawer"
          side="right"
          className="bg-[#08090A] border-[#25272B] p-6 flex flex-col justify-between overflow-y-auto"
        >
          <div>
            <DrawerHeader className="p-0 pb-6 border-b border-[#25272B]">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-white text-[#08090A] font-bold text-xs tracking-tight">
                  F
                </div>
                <DrawerTitle className="text-sm font-semibold tracking-tight text-white">
                  Flow <span className="text-[#82848C] font-normal text-xs">by Pathixo</span>
                </DrawerTitle>
              </div>
            </DrawerHeader>

            <nav className="mt-6 flex flex-col space-y-1" aria-label="Primary navigation">
              {links.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`min-h-[44px] flex items-center justify-between text-base font-medium transition-colors py-2.5 px-2 rounded-md border-b border-[#1E2024] ${MARKETING_FOCUS_RING} ${
                      isActive ? 'text-white' : 'text-[#A0A2A8] hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
            </nav>
          </div>

          <nav
            className="pt-6 border-t border-[#25272B] flex flex-col gap-3"
            aria-label="Account actions"
          >
            {/* TODO: Remove temporary /workspace shortcut once /login is implemented */}
            <Link
              href="/workspace"
              onClick={() => setOpen(false)}
              className={`w-full min-h-[44px] rounded-md border border-[#25272B] bg-[#15171A] text-white text-sm font-medium flex items-center justify-center hover:bg-[#1B1D21] transition-colors ${MARKETING_FOCUS_RING}`}
            >
              Open Console
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={`w-full min-h-[44px] rounded-md border border-[#25272B] bg-[#101113] text-white text-sm font-medium flex items-center justify-center hover:bg-[#1B1D21] transition-colors ${MARKETING_FOCUS_RING}`}
            >
              Log in
            </Link>
            <a
              href="#cta"
              onClick={() => setOpen(false)}
              className={`w-full min-h-[44px] rounded-md bg-white text-[#08090A] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors ${MARKETING_FOCUS_RING}`}
            >
              Request an assessment
              <ArrowRight className="h-4 w-4" />
            </a>
          </nav>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
