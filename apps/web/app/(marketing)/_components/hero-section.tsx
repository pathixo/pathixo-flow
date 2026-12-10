import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import { MarketingContainer } from './marketing-container';
import { DashboardPreview } from './dashboard-preview';
import { MARKETING_FOCUS_RING } from './nav-links';

export function HeroSection() {
  return (
    <section className="relative pt-12 pb-16 md:pt-16 md:pb-24 overflow-hidden bg-[#08090A]">
      <MarketingContainer>
        {/* Left-Aligned Editorial Headline */}
        <div className="max-w-3xl space-y-5 text-left mb-16 md:mb-20">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-white leading-[1.08]">
            Automate the work.
            <br />
            <span className="text-[#A0A2A8]">Stay in control.</span>
          </h1>

          {/* Supporting Copy */}
          <p className="text-base sm:text-lg text-[#A0A2A8] max-w-2xl leading-relaxed">
            Production-grade WhatsApp, email, and intelligent workflow automations. Delivered and
            operated by Pathixo engineers per client, with usage and costs reported transparently.
          </p>

          {/* Dual Action Buttons (Left Aligned) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
            <a
              href="#cta"
              className={`w-full sm:w-auto h-11 px-6 rounded-lg bg-white text-black text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors shadow-lg ${MARKETING_FOCUS_RING}`}
            >
              Request an assessment
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#capabilities"
              className={`w-full sm:w-auto h-11 px-6 rounded-lg border border-[#25272B] bg-[#121418] text-white text-sm font-medium inline-flex items-center justify-center hover:bg-[#1B1D21] transition-colors ${MARKETING_FOCUS_RING}`}
            >
              Explore the platform
            </a>
          </div>
        </div>
      </MarketingContainer>

      {/* Full-bleed 3D Perspective Dashboard Preview with generous top breathing room */}
      <MarketingContainer bleed className="mt-4 md:mt-8">
        <DashboardPreview />
      </MarketingContainer>
    </section>
  );
}
