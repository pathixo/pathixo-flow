'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight } from 'lucide-react';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  cn,
} from '@pathixo/ui';
import {
  formatWhatsappTimestamp,
  type WhatsappTemplateItem,
} from '../_data/fixtures';

interface ConfigureWhatsappDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  remainingSteps: string[];
}

export function ConfigureWhatsappDialog({
  open,
  onOpenChange,
  remainingSteps,
}: ConfigureWhatsappDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configure WhatsApp (Meta Cloud API)</DialogTitle>
          <DialogDescription>
            Provider pairing requires server-side credentials and deployment of the whatsapp-automation worker.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-2.5 rounded-md border border-warning/30 bg-warning/5 p-3">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <div className="font-semibold text-text-primary">
                Backend integration pending
              </div>
              <p className="text-text-secondary">
                No Meta Cloud API secret or webhook endpoint is active in this workspace. Secrets are never collected in browser forms and must be provisioned via environment configuration.
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-md border border-border bg-surface-subtle/50 p-3">
            <div className="font-medium text-text-primary">
              Required provisioning checklist
            </div>
            <ol className="space-y-1.5 text-text-secondary">
              {remainingSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="font-mono text-text-primary">
                    0{index + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button asChild variant="primary" size="sm">
            <Link
              href="/workspace/settings"
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center gap-1.5"
            >
              <span>Open workspace settings</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type TemplateFilter = 'All' | WhatsappTemplateItem['status'];

const TEMPLATE_STATUS_FILTERS: TemplateFilter[] = [
  'All',
  'Approved',
  'Pending',
  'Rejected',
];

const TEMPLATE_BADGE_VARIANT: Record<
  WhatsappTemplateItem['status'],
  'success' | 'warning' | 'destructive'
> = {
  Approved: 'success',
  Pending: 'warning',
  Rejected: 'destructive',
};

interface TemplatesBrowserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templates: WhatsappTemplateItem[];
}

export function TemplatesBrowserDialog({
  open,
  onOpenChange,
  templates,
}: TemplatesBrowserDialogProps) {
  const [filter, setFilter] = React.useState<TemplateFilter>('All');

  const visibleTemplates = React.useMemo(() => {
    if (filter === 'All') return templates;
    return templates.filter((tpl) => tpl.status === filter);
  }, [templates, filter]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>WhatsApp message templates (fixture)</DialogTitle>
          <DialogDescription>
            Preview of approved, pending, and rejected Meta templates. Live template sync activates once whatsapp-automation is connected.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div
            role="group"
            aria-label="Filter templates by approval status"
            className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-subtle p-0.5"
          >
            {TEMPLATE_STATUS_FILTERS.map((status) => {
              const selected = filter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(status)}
                  className={cn(
                    'cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    selected
                      ? 'bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {visibleTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-md border border-border bg-surface-subtle/40 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono font-semibold text-text-primary">
                    {tpl.name}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-text-secondary">
                      {tpl.category} · {tpl.language}
                    </span>
                    <Badge variant={TEMPLATE_BADGE_VARIANT[tpl.status]}>
                      {tpl.status}
                    </Badge>
                  </div>
                </div>
                <p className="mt-1.5 text-text-secondary leading-relaxed">
                  {tpl.bodyPreview}
                </p>
                <div className="mt-1.5 text-text-secondary">
                  Updated {formatWhatsappTimestamp(tpl.updatedAt)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
