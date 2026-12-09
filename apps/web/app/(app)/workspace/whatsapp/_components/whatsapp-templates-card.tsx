import { FileText, Plus } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
} from '@pathixo/ui';
import type { WhatsappTemplateItem } from '../_data/fixtures';

interface WhatsappTemplatesCardProps {
  templates: WhatsappTemplateItem[];
  showFixtures: boolean;
  onViewTemplates: () => void;
  onConfigure: () => void;
}

export function WhatsappTemplatesCard({
  templates,
  showFixtures,
  onViewTemplates,
  onConfigure,
}: WhatsappTemplatesCardProps) {
  const total = templates.length;
  const approvedCount = templates.filter((t) => t.status === 'Approved').length;
  const pendingCount = templates.filter((t) => t.status === 'Pending').length;
  const rejectedCount = templates.filter((t) => t.status === 'Rejected').length;

  const safeTotal = Math.max(1, total);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const approvedLen = (approvedCount / safeTotal) * circumference;
  const pendingLen = (pendingCount / safeTotal) * circumference;
  const rejectedLen = (rejectedCount / safeTotal) * circumference;

  const rows = [
    {
      label: 'Approved',
      count: approvedCount,
      pct: Math.round((approvedCount / safeTotal) * 100),
      dotClass: 'bg-success',
    },
    {
      label: 'Pending',
      count: pendingCount,
      pct: Math.round((pendingCount / safeTotal) * 100),
      dotClass: 'bg-warning',
    },
    {
      label: 'Rejected',
      count: rejectedCount,
      pct: Math.round((rejectedCount / safeTotal) * 100),
      dotClass: 'bg-danger',
    },
  ];

  return (
    <Card className="shadow-xs flex flex-col justify-between">
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
            aria-hidden="true"
          >
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Template status
            </CardTitle>
            <p className="mt-0.5 text-xs text-text-secondary">
              {showFixtures ? 'Meta approval summary (fixture)' : 'Not synced'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewTemplates}
          className="cursor-pointer text-xs font-medium text-brand hover:text-brand-hover hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          View all
        </button>
      </CardHeader>

      <CardContent className="space-y-4">
        {showFixtures ? (
          <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-nowrap">
            {/* SVG Donut Ring */}
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 96 96"
                className="h-24 w-24 -rotate-90"
                role="img"
                aria-label={`${total} fixture templates: ${approvedCount} approved, ${pendingCount} pending, ${rejectedCount} rejected`}
              >
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-surface-subtle"
                />
                {approvedCount > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${approvedLen} ${circumference}`}
                    strokeDashoffset={0}
                    className="text-success"
                  />
                )}
                {pendingCount > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${pendingLen} ${circumference}`}
                    strokeDashoffset={-approvedLen}
                    className="text-warning"
                  />
                )}
                {rejectedCount > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${rejectedLen} ${circumference}`}
                    strokeDashoffset={-(approvedLen + pendingLen)}
                    className="text-danger"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-semibold tabular-nums leading-none text-text-primary">
                  {total}
                </span>
                <span className="mt-0.5 text-xs text-text-secondary">
                  Templates
                </span>
              </div>
            </div>

            {/* Breakdown Legend */}
            <div className="min-w-0 flex-1 space-y-2.5 text-xs">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 text-text-secondary">
                    <span
                      className={`h-2 w-2 rounded-sm shrink-0 ${row.dotClass}`}
                      aria-hidden="true"
                    />
                    <span>{row.label}</span>
                  </div>
                  <div className="font-mono tabular-nums font-medium text-text-primary">
                    {row.count}{' '}
                    <span className="text-text-secondary font-normal">
                      ({row.pct}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            title="No templates synced"
            headingLevel="h3"
            description="Connect Meta Cloud API to sync approved templates."
            className="py-6"
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <Button variant="outline" size="sm" onClick={onViewTemplates}>
            View templates
          </Button>
          <Button variant="secondary" size="sm" onClick={onConfigure}>
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Create template</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
