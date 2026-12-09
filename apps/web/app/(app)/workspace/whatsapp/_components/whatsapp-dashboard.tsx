'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Database,
  FileText,
  GitBranch,
  MessageCircle,
  PlayCircle,
  RefreshCw,
  Settings2,
  Users,
} from 'lucide-react';
import {
  Button,
  StatusBadge,
  cn,
} from '@pathixo/ui';
import {
  PROVIDER_HEALTH_CHECKS,
  REMAINING_SETUP_STEPS,
  WHATSAPP_ACTIVITY_BY_RANGE,
  WHATSAPP_CONTACTS_FIXTURE,
  WHATSAPP_KPIS_BY_RANGE,
  WHATSAPP_RECENT_MESSAGES,
  WHATSAPP_TEMPLATES_FIXTURE,
  type WhatsappActivityRange,
} from '../_data/fixtures';
import { WhatsappKpiGrid } from './whatsapp-kpi-grid';
import { WhatsappActivityChart } from './whatsapp-activity-chart';
import { WhatsappProviderHealth } from './whatsapp-provider-health';
import { WhatsappTemplatesCard } from './whatsapp-templates-card';
import { WhatsappContactsCard } from './whatsapp-contacts-card';
import { WhatsappMessagesTable } from './whatsapp-messages-table';
import {
  ConfigureWhatsappDialog,
  TemplatesBrowserDialog,
} from './whatsapp-dialogs';

const RANGE_OPTIONS: { value: WhatsappActivityRange; label: string }[] = [
  { value: '24h', label: '24h' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
];

const SHORTCUT_TILE_CLASS =
  'group flex items-center justify-between gap-3 rounded-md border border-border bg-surface p-3.5 text-left shadow-xs transition-colors hover:border-brand/40 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand';

export function WhatsappDashboard() {
  const [range, setRange] = React.useState<WhatsappActivityRange>('24h');
  const [showFixtures, setShowFixtures] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [configureOpen, setConfigureOpen] = React.useState(false);
  const [templatesOpen, setTemplatesOpen] = React.useState(false);
  const refreshTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  React.useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    if (refreshTimerRef.current !== null) {
      clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = setTimeout(() => {
      setRefreshing(false);
      refreshTimerRef.current = null;
    }, 350);
  };

  const approvedTemplates = WHATSAPP_TEMPLATES_FIXTURE.filter(
    (t) => t.status === 'Approved'
  ).length;

  return (
    <div className="space-y-5">
      {/* A. Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-success/20 bg-success/10 text-success"
            aria-hidden="true"
          >
            <MessageCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
                WhatsApp
              </h1>
              <StatusBadge status="warning" label="Not connected" />
              <button
                type="button"
                onClick={() => setShowFixtures((prev) => !prev)}
                aria-pressed={showFixtures}
                title={
                  showFixtures
                    ? 'Showing typed preview fixtures (click to inspect disconnected empty state)'
                    : 'Showing disconnected empty state (click to restore typed fixtures)'
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Database className="h-3 w-3 text-brand" aria-hidden="true" />
                <span>
                  {showFixtures ? 'Fixture preview' : 'Empty view'}
                </span>
              </button>
            </div>
            <p className="text-sm text-text-secondary">
              Monitor messaging activity, delivery performance and WhatsApp automation.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="WhatsApp metrics date range"
            className="inline-flex h-8 items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5"
          >
            {RANGE_OPTIONS.map((opt) => {
              const selected = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRange(opt.value)}
                  className={cn(
                    'cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    selected
                      ? 'bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh WhatsApp status and fixtures"
          >
            <RefreshCw
              className={cn(
                'mr-1.5 h-3.5 w-3.5',
                refreshing && 'animate-spin'
              )}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setConfigureOpen(true)}
          >
            <Settings2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Configure WhatsApp</span>
          </Button>
        </div>
      </div>

      {/* B. KPI Cards */}
      <WhatsappKpiGrid
        metrics={WHATSAPP_KPIS_BY_RANGE[range]}
        showFixtures={showFixtures}
        loading={refreshing}
      />

      {/* C + D. Message Activity (Left) + Connection & Health (Right) */}
      <section
        aria-label="Messaging activity and provider health"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <WhatsappActivityChart
            range={range}
            points={WHATSAPP_ACTIVITY_BY_RANGE[range]}
            showFixtures={showFixtures}
            loading={refreshing}
            onEnableFixtures={() => setShowFixtures(true)}
          />
        </div>

        <div className="lg:col-span-5">
          <WhatsappProviderHealth
            checks={PROVIDER_HEALTH_CHECKS}
            remainingSteps={REMAINING_SETUP_STEPS}
            onConfigure={() => setConfigureOpen(true)}
          />
        </div>
      </section>

      {/* H. Quick Navigation & Shortcut Cards */}
      <section
        aria-label="Quick actions"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          onClick={() => setTemplatesOpen(true)}
          className={cn(SHORTCUT_TILE_CLASS, 'cursor-pointer')}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-brand-subtle text-brand"
              aria-hidden="true"
            >
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-text-primary group-hover:text-brand transition-colors">
                Message Templates
              </div>
              <div className="text-xs text-text-secondary truncate">
                {showFixtures
                  ? `${approvedTemplates} approved (fixture)`
                  : 'Sync required'}
              </div>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>

        <Link href="/workspace/workflows" className={SHORTCUT_TILE_CLASS}>
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary"
              aria-hidden="true"
            >
              <GitBranch className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-text-primary group-hover:text-brand transition-colors">
                Workflows
              </div>
              <div className="text-xs text-text-secondary truncate">
                Automation definitions
              </div>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        <Link href="/workspace/executions" className={SHORTCUT_TILE_CLASS}>
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary"
              aria-hidden="true"
            >
              <PlayCircle className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-text-primary group-hover:text-brand transition-colors">
                Executions
              </div>
              <div className="text-xs text-text-secondary truncate">
                Run history &amp; queue state
              </div>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        <Link href="/workspace/contacts" className={SHORTCUT_TILE_CLASS}>
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary"
              aria-hidden="true"
            >
              <Users className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-text-primary group-hover:text-brand transition-colors">
                Contacts
              </div>
              <div className="text-xs text-text-secondary truncate">
                {showFixtures
                  ? `${WHATSAPP_CONTACTS_FIXTURE.total.toLocaleString('en-US')} fixture contacts`
                  : 'Opt-in & STOP records'}
              </div>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </section>

      {/* E + F + G. Recent Messages (Left) + Template Donut & Opt-in Consent (Right) */}
      <section
        aria-label="Recent messages, template status, and contact opt-in summary"
        className="grid grid-cols-1 gap-4 xl:grid-cols-12"
      >
        <div className="xl:col-span-8">
          <WhatsappMessagesTable
            messages={WHATSAPP_RECENT_MESSAGES}
            range={range}
            showFixtures={showFixtures}
            loading={refreshing}
            onEnableFixtures={() => setShowFixtures(true)}
          />
        </div>

        <div className="space-y-4 xl:col-span-4">
          <WhatsappTemplatesCard
            templates={WHATSAPP_TEMPLATES_FIXTURE}
            showFixtures={showFixtures}
            onViewTemplates={() => setTemplatesOpen(true)}
            onConfigure={() => setConfigureOpen(true)}
          />
          <WhatsappContactsCard
            summary={WHATSAPP_CONTACTS_FIXTURE}
            showFixtures={showFixtures}
          />
        </div>
      </section>

      {/* Modals */}
      <ConfigureWhatsappDialog
        open={configureOpen}
        onOpenChange={setConfigureOpen}
        remainingSteps={REMAINING_SETUP_STEPS}
      />

      <TemplatesBrowserDialog
        open={templatesOpen}
        onOpenChange={setTemplatesOpen}
        templates={WHATSAPP_TEMPLATES_FIXTURE}
      />
    </div>
  );
}
