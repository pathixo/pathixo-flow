import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, GitBranch, Mail, MessageCircle, Play } from 'lucide-react';

export const metadata: Metadata = {
  title: {
    template: '%s | Pathixo Flow',
    default: 'Sign in',
  },
  robots: {
    index: false,
    follow: false,
  },
};

const PILLARS = [
  {
    icon: MessageCircle,
    title: 'WhatsApp',
    subtitle: 'Business messaging',
  },
  {
    icon: Mail,
    title: 'Email',
    subtitle: 'Transactional & campaigns',
  },
  {
    icon: GitBranch,
    title: 'Workflows',
    subtitle: 'Triggers, actions, and more',
  },
];

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      data-theme="dark"
      className="dark min-h-screen bg-canvas text-text-primary flex flex-col justify-between [color-scheme:dark] antialiased selection:bg-text-primary selection:text-canvas"
    >
      {/* Top Bar — aligned with MarketingContainer */}
      <header className="w-full">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-md px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-text-primary text-canvas text-xs font-bold tracking-tight">
              F
            </span>
            <span className="text-sm font-semibold tracking-tight text-text-primary">
              Flow <span className="font-normal text-text-secondary">by Pathixo</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to site</span>
          </Link>
        </div>
      </header>

      {/* Main Content — aligned with MarketingContainer */}
      <main className="mx-auto my-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial Showcase (Desktop) */}
          <section
            aria-label="Platform highlights"
            className="hidden lg:flex lg:col-span-7 flex-col justify-center space-y-8 pr-8"
          >
            <div className="space-y-4">
              <p className="text-4xl xl:text-5xl font-semibold tracking-tight leading-tight text-text-primary">
                Automation,
                <br />
                <span className="text-brand">under control.</span>
              </p>
              <p className="max-w-lg text-base text-text-secondary">
                WhatsApp, email, and workflows. One operational workspace.
              </p>
            </div>

            {/* 3 Channel Pillars */}
            <div className="grid grid-cols-3 gap-6 border-t border-border-subtle pt-6">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="flex items-start gap-2.5">
                    <Icon
                      className="mt-0.5 h-4 w-4 shrink-0 text-text-secondary"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-sm font-medium text-text-primary">
                        {pillar.title}
                      </div>
                      <div className="mt-0.5 text-xs text-text-secondary">
                        {pillar.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Architectural Workflow Pipeline Diagram */}
            <div
              className="relative h-44 w-full max-w-xl select-none"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 480 140"
                className="h-full w-full fill-none text-brand"
              >
                {/* Connecting paths */}
                <path
                  d="M 10 50 H 110 C 135 50, 135 28, 165 28 H 245 C 275 28, 275 68, 305 68 H 470"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1.25"
                />
                <path
                  d="M 75 50 C 95 50, 95 108, 125 108 H 240 C 265 108, 265 68, 295 68"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1.25"
                />
                {/* Junction dots */}
                <circle cx="110" cy="50" r="2.5" fill="currentColor" fillOpacity="0.7" />
                <circle cx="235" cy="28" r="2.5" fill="currentColor" fillOpacity="0.7" />
                <circle cx="155" cy="108" r="2.5" fill="currentColor" fillOpacity="0.7" />
                <circle cx="380" cy="68" r="2.5" fill="currentColor" fillOpacity="0.7" />
              </svg>

              {/* Node 1: Trigger */}
              <div className="absolute left-8 top-8 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-brand">
                <Play className="h-4 w-4" />
              </div>
              {/* Node 2: Workflow */}
              <div className="absolute left-40 top-2 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-brand">
                <GitBranch className="h-4 w-4" />
              </div>
              {/* Node 3: WhatsApp */}
              <div className="absolute left-52 bottom-2 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-brand">
                <MessageCircle className="h-4 w-4" />
              </div>
              {/* Node 4: Email */}
              <div className="absolute right-24 top-12 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-brand">
                <Mail className="h-4 w-4" />
              </div>
            </div>
          </section>

          {/* Right Auth Form Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 text-center lg:text-left text-xs text-text-secondary">
        Pathixo Flow · Authentication UI shell
      </footer>
    </div>
  );
}
