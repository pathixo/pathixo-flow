'use client';

import * as React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCheck,
  Database,
  Edit3,
  Eye,
  FileText,
  Mail,
  MailOpen,
  Plus,
  Send,
  Settings2,
  Unplug,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@pathixo/ui';
import { useConsoleToast } from '../../../_components/console-toast';
import { formatConsoleTimestamp } from '@/lib/services/demo-storage';
import {
  EMAIL_ACTIVITY_SERIES,
  RECENT_EMAIL_ACTIVITY_FIXTURE,
  SEEDED_EMAIL_TEMPLATES,
  emailService,
  type EmailActivityRecord,
  type EmailTemplateInput,
  type EmailTemplateItem,
} from '@/lib/services/email';

export function EmailDashboard() {
  const { toast } = useConsoleToast();
  const [showDemo, setShowDemo] = React.useState(true);
  const [templates, setTemplates] = React.useState<EmailTemplateItem[]>(
    SEEDED_EMAIL_TEMPLATES
  );
  const [activeBarIndex, setActiveBarIndex] = React.useState<number | null>(
    null
  );

  const [providerDialogOpen, setProviderDialogOpen] = React.useState(false);
  const [templateFormOpen, setTemplateFormOpen] = React.useState(false);
  const [editingTemplate, setEditingTemplate] =
    React.useState<EmailTemplateItem | null>(null);
  const [previewTemplate, setPreviewTemplate] =
    React.useState<EmailTemplateItem | null>(null);
  const [detailEmail, setDetailEmail] =
    React.useState<EmailActivityRecord | null>(null);

  const [tplName, setTplName] = React.useState('');
  const [tplSubject, setTplSubject] = React.useState('');
  const [tplCategory, setTplCategory] =
    React.useState<EmailTemplateInput['category']>('Onboarding');
  const [tplStatus, setTplStatus] =
    React.useState<EmailTemplateInput['status']>('Draft');
  const [tplBody, setTplBody] = React.useState('');

  React.useEffect(() => {
    setTemplates(emailService.loadTemplates());
  }, []);

  const openCreateTemplate = () => {
    setEditingTemplate(null);
    setTplName('');
    setTplSubject('');
    setTplCategory('Onboarding');
    setTplStatus('Draft');
    setTplBody('Hi {{first_name}}, ');
    setTemplateFormOpen(true);
  };

  const openEditTemplate = (tpl: EmailTemplateItem) => {
    setEditingTemplate(tpl);
    setTplName(tpl.name);
    setTplSubject(tpl.subject);
    setTplCategory(tpl.category);
    setTplStatus(tpl.status);
    setTplBody(tpl.bodyPreview);
    setTemplateFormOpen(true);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplSubject.trim()) {
      toast({
        tone: 'error',
        title: 'Template fields required',
        description: 'Enter both template slug and email subject.',
      });
      return;
    }

    const input: EmailTemplateInput = {
      name: tplName,
      subject: tplSubject,
      category: tplCategory,
      status: tplStatus,
      bodyPreview: tplBody,
    };

    if (editingTemplate) {
      setTemplates((prev) =>
        emailService.updateTemplate(prev, editingTemplate.id, input)
      );
      toast({
        tone: 'success',
        title: 'Email template updated (demo)',
        description: `Updated "${tplName}" in session state.`,
      });
    } else {
      setTemplates((prev) => emailService.createTemplate(prev, input));
      toast({
        tone: 'success',
        title: 'Email template created (demo)',
        description: `Saved "${tplName}" as ${tplStatus}. No live emails sent.`,
      });
    }
    setTemplateFormOpen(false);
  };

  const handleSimulatedTest = () => {
    toast({
      tone: 'info',
      title: 'Test configuration check (Simulated)',
      description:
        'Verified UI readiness. Amazon SES and Resend workers are scheduled for a later phase.',
    });
  };

  const totalDelivered = EMAIL_ACTIVITY_SERIES.reduce(
    (sum, pt) => sum + pt.delivered,
    0
  );
  const totalFailed = EMAIL_ACTIVITY_SERIES.reduce(
    (sum, pt) => sum + pt.failed,
    0
  );
  const totalOpened = EMAIL_ACTIVITY_SERIES.reduce(
    (sum, pt) => sum + pt.opened,
    0
  );
  const totalSent = totalDelivered + totalFailed;
  const openRate =
    totalDelivered > 0 ? ((totalOpened / totalDelivered) * 100).toFixed(1) : '0.0';

  const rawMax = Math.max(
    1,
    ...EMAIL_ACTIVITY_SERIES.map((p) => p.delivered + p.failed)
  );
  const maxBar = Math.ceil(rawMax / 100) * 100;
  const activePoint =
    activeBarIndex !== null
      ? EMAIL_ACTIVITY_SERIES[activeBarIndex] ?? null
      : null;

  const approvedCount = templates.filter((t) => t.status === 'Approved').length;
  const draftCount = templates.filter((t) => t.status === 'Draft').length;

  const kpiCards = [
    {
      label: 'Emails Sent (Demo)',
      value: showDemo ? totalSent.toLocaleString('en-US') : '—',
      sublabel: showDemo ? '7-day preview sample' : 'Service not connected',
      icon: Send,
      iconClass: 'bg-brand-subtle text-brand',
    },
    {
      label: 'Delivered (Demo)',
      value: showDemo ? totalDelivered.toLocaleString('en-US') : '—',
      sublabel: showDemo ? '99.4% preview rate' : 'Service not connected',
      icon: CheckCheck,
      iconClass: 'bg-success-bg text-success',
    },
    {
      label: 'Open Rate (Demo)',
      value: showDemo ? `${openRate}%` : '—',
      sublabel: showDemo ? `${totalOpened.toLocaleString('en-US')} opens` : 'Service not connected',
      icon: MailOpen,
      iconClass: 'bg-surface-subtle text-text-secondary',
    },
    {
      label: 'Failed Emails (Demo)',
      value: showDemo ? String(totalFailed) : '—',
      sublabel: showDemo ? 'Preview bounces' : 'Service not connected',
      icon: AlertTriangle,
      iconClass: 'bg-danger-bg text-danger',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle text-text-secondary"
            aria-hidden="true"
          >
            <Mail className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
                Email
              </h1>
              <StatusBadge status="warning" label="Coming Soon · Not Connected" />
              <button
                type="button"
                onClick={() => setShowDemo((p) => !p)}
                aria-pressed={showDemo}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-text-primary shadow-xs hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Database className="h-3 w-3 text-brand" aria-hidden="true" />
                <span>{showDemo ? 'Demo preview: On' : 'Demo preview: Off'}</span>
              </button>
            </div>
            <p className="text-sm text-text-secondary">
              Manage email automation, templates and delivery activity (future integration preview).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSimulatedTest}
          >
            Test Configuration
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setProviderDialogOpen(true)}
          >
            <Settings2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Configure Provider</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <section
        aria-label="Email preview metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="shadow-xs">
              <CardContent className="p-4 pt-4">
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                      card.iconClass
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xs font-medium text-text-secondary">
                      {card.label}
                    </h2>
                    <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
                      {card.value}
                    </div>
                    <p className="mt-1 text-xs text-text-secondary truncate">
                      {card.sublabel}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* A. Email Activity Chart + B. Provider Connection */}
      <section
        aria-label="Email activity and provider readiness"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="shadow-xs lg:col-span-7 flex flex-col justify-between">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Email activity (demo preview)
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Delivered, open trends, and failed preview runs
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {!showDemo ? (
              <EmptyState
                icon={<Unplug className="h-5 w-5" />}
                title="Email automation not connected"
                headingLevel="h3"
                description="Email dispatches and open tracking will appear here once apps/email-automation is deployed."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowDemo(true)}
                  >
                    Show demo preview
                  </Button>
                }
              />
            ) : (
              <>
                <div
                  aria-live="polite"
                  aria-atomic="true"
                  className="flex items-center justify-between rounded-md border border-border-subtle bg-surface-subtle px-3 py-1.5 text-xs"
                >
                  {activePoint ? (
                    <>
                      <span className="font-mono font-medium text-text-primary">
                        {activePoint.label}
                      </span>
                      <span className="tabular-nums text-text-secondary">
                        Delivered:{' '}
                        <span className="font-medium text-success">
                          {activePoint.delivered}
                        </span>{' '}
                        · Opened:{' '}
                        <span className="font-medium text-brand">
                          {activePoint.opened}
                        </span>{' '}
                        · Failed:{' '}
                        <span className="font-medium text-danger">
                          {activePoint.failed}
                        </span>
                      </span>
                    </>
                  ) : (
                    <span className="text-text-secondary">
                      Hover or focus a bar to inspect demo email delivery breakdown.
                    </span>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Email delivery demo activity"
                  className="relative pt-2"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-2 bottom-6 flex flex-col justify-between"
                  >
                    <div className="border-b border-dashed border-border-subtle" />
                    <div className="border-b border-dashed border-border-subtle" />
                    <div className="border-b border-border" />
                  </div>

                  <div
                    className="relative grid h-36 items-end gap-2 pb-6"
                    style={{
                      gridTemplateColumns: `repeat(${EMAIL_ACTIVITY_SERIES.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {EMAIL_ACTIVITY_SERIES.map((pt, index) => {
                      const total = pt.delivered + pt.failed;
                      const heightPct = Math.max(
                        8,
                        Math.round((total / maxBar) * 100)
                      );
                      const failedPct =
                        pt.failed > 0
                          ? Math.max(5, Math.round((pt.failed / total) * 100))
                          : 0;
                      const selected = activeBarIndex === index;

                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onMouseEnter={() => setActiveBarIndex(index)}
                          onMouseLeave={() => setActiveBarIndex(null)}
                          onFocus={() => setActiveBarIndex(index)}
                          onBlur={() => setActiveBarIndex(null)}
                          aria-label={`${pt.label}: ${pt.delivered} delivered, ${pt.opened} opened, ${pt.failed} failed`}
                          className={cn(
                            'group relative flex h-full cursor-pointer flex-col items-center justify-end rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                            selected
                              ? 'bg-surface-subtle'
                              : 'hover:bg-surface-subtle/50'
                          )}
                        >
                          <div
                            className="flex w-3 flex-col justify-end overflow-hidden rounded-t-sm transition-all sm:w-4"
                            style={{ height: `${heightPct}%` }}
                          >
                            {failedPct > 0 && (
                              <div
                                className="w-full bg-danger"
                                style={{ height: `${failedPct}%` }}
                              />
                            )}
                            <div className="w-full flex-1 bg-success/85 group-hover:bg-success" />
                          </div>
                          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 font-mono text-xs text-text-secondary hidden sm:inline">
                            {pt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* B. Email Provider Connection */}
        <Card className="shadow-xs lg:col-span-5 flex flex-col justify-between">
          <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Email provider connection
            </CardTitle>
            <StatusBadge status="warning" label="Not connected" />
          </CardHeader>

          <CardContent className="space-y-3 text-xs">
            <div className="divide-y divide-border rounded-md border border-border">
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div>
                  <div className="font-medium text-text-primary">Amazon SES</div>
                  <div className="text-text-secondary">
                    Primary transactional relay (Planned)
                  </div>
                </div>
                <Badge variant="warning">Not configured</Badge>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div>
                  <div className="font-medium text-text-primary">Resend</div>
                  <div className="text-text-secondary">
                    Secondary webhook-verified provider (Planned)
                  </div>
                </div>
                <Badge variant="warning">Not configured</Badge>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div>
                  <div className="font-medium text-text-primary">
                    Suppression &amp; Bounce Sync
                  </div>
                  <div className="text-text-secondary">
                    SNS / webhook endpoint registration
                  </div>
                </div>
                <Badge variant="default">Pending worker</Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSimulatedTest}
              >
                Test Configuration
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setProviderDialogOpen(true)}
              >
                Configure Provider
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* C. Email Templates + D. Recent Email Activity */}
      <section
        aria-label="Email templates and activity log"
        className="grid grid-cols-1 gap-4 xl:grid-cols-12"
      >
        <Card className="shadow-xs xl:col-span-5">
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
                  Email templates (demo)
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {templates.length} total · {approvedCount} approved ·{' '}
                  {draftCount} draft
                </p>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={openCreateTemplate}>
              <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              <span>Create</span>
            </Button>
          </CardHeader>

          <CardContent className="space-y-2.5">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface-subtle/40 px-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium text-text-primary truncate">
                      {tpl.name}
                    </span>
                    <Badge
                      variant={
                        tpl.status === 'Approved' ? 'success' : 'default'
                      }
                    >
                      {tpl.status}
                    </Badge>
                  </div>
                  <div className="mt-0.5 text-text-secondary truncate">
                    {tpl.subject}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(tpl)}
                    aria-label={`Preview ${tpl.name}`}
                    className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditTemplate(tpl)}
                    aria-label={`Edit ${tpl.name}`}
                    className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-xs xl:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Recent email activity (demo preview)
            </CardTitle>
            <p className="mt-0.5 text-xs text-text-secondary">
              Simulated preview logs until SES / Resend worker ships.
            </p>
          </CardHeader>

          <CardContent>
            {!showDemo ? (
              <EmptyState
                title="No live emails dispatched"
                headingLevel="h3"
                description="Live email dispatches remain disabled until Email automation is connected."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Subject / Workflow</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {RECENT_EMAIL_ACTIVITY_FIXTURE.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-xs font-medium text-text-primary whitespace-nowrap">
                        {item.recipient}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium text-text-primary">
                          {item.subject}
                        </div>
                        <div className="text-xs text-text-secondary">
                          {item.workflowName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.status === 'Delivered'
                              ? 'success'
                              : item.status === 'Opened'
                                ? 'brand'
                                : item.status === 'Failed'
                                  ? 'destructive'
                                  : 'warning'
                          }
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                        {formatConsoleTimestamp(item.timestamp, true)}
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          type="button"
                          onClick={() => setDetailEmail(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-text-primary hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>View</span>
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Configure Provider Modal */}
      <Dialog open={providerDialogOpen} onOpenChange={setProviderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email provider readiness</DialogTitle>
            <DialogDescription>
              Email automation (Amazon SES / Resend) belongs to a planned phase and cannot send live mail yet.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-md border border-border bg-surface-subtle/50 p-3 text-xs text-text-secondary space-y-1.5">
            <div className="font-medium text-text-primary">
              Server provisioning required:
            </div>
            <p>1. Deploy standalone apps/email-automation worker service.</p>
            <p>2. Configure verified sending domain (DKIM / SPF) and server-side API credentials.</p>
            <p>3. Register bounce/complaint webhook callbacks into workspace ingestion.</p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setProviderDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create / Edit Template Modal */}
      <Dialog open={templateFormOpen} onOpenChange={setTemplateFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? 'Edit email template (demo)' : 'Create email template (demo)'}
            </DialogTitle>
            <DialogDescription>
              Saved in browser session only. Provider sync activates when email-automation connects.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTemplate} className="space-y-3 text-xs">
            <div>
              <label
                htmlFor="etpl-name"
                className="mb-1 block font-medium text-text-primary"
              >
                Template slug
              </label>
              <input
                id="etpl-name"
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="welcome_onboarding_email"
                className="h-9 w-full rounded-md border border-border bg-surface px-3 font-mono text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </div>

            <div>
              <label
                htmlFor="etpl-subject"
                className="mb-1 block font-medium text-text-primary"
              >
                Subject line
              </label>
              <input
                id="etpl-subject"
                type="text"
                value={tplSubject}
                onChange={(e) => setTplSubject(e.target.value)}
                placeholder="Welcome to {{workspace_name}}"
                className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="etpl-cat"
                  className="mb-1 block font-medium text-text-primary"
                >
                  Category
                </label>
                <select
                  id="etpl-cat"
                  value={tplCategory}
                  onChange={(e) =>
                    setTplCategory(
                      e.target.value as EmailTemplateInput['category']
                    )
                  }
                  className="h-8 w-full rounded-md border border-border bg-surface px-2 text-xs text-text-primary"
                >
                  <option value="Onboarding">Onboarding</option>
                  <option value="Billing">Billing</option>
                  <option value="Feedback">Feedback</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="etpl-status"
                  className="mb-1 block font-medium text-text-primary"
                >
                  Status
                </label>
                <select
                  id="etpl-status"
                  value={tplStatus}
                  onChange={(e) =>
                    setTplStatus(
                      e.target.value as EmailTemplateInput['status']
                    )
                  }
                  className="h-8 w-full rounded-md border border-border bg-surface px-2 text-xs text-text-primary"
                >
                  <option value="Draft">Draft</option>
                  <option value="Approved">Approved</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="etpl-body"
                className="mb-1 block font-medium text-text-primary"
              >
                Body preview
              </label>
              <textarea
                id="etpl-body"
                rows={4}
                value={tplBody}
                onChange={(e) => setTplBody(e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setTemplateFormOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save template
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Preview Template Dialog */}
      <Dialog
        open={previewTemplate !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewTemplate(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-mono text-base">
              {previewTemplate?.name}
            </DialogTitle>
            <DialogDescription>
              {previewTemplate?.category} · {previewTemplate?.status}
            </DialogDescription>
          </DialogHeader>

          {previewTemplate && (
            <div className="space-y-3 text-xs">
              <div className="rounded-md border border-border bg-surface-subtle/50 p-3">
                <div className="text-text-secondary">Subject</div>
                <div className="mt-0.5 font-medium text-text-primary">
                  {previewTemplate.subject}
                </div>
              </div>
              <div className="rounded-md border border-border bg-surface p-3 leading-relaxed text-text-primary whitespace-pre-wrap">
                {previewTemplate.bodyPreview}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPreviewTemplate(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Detail Modal */}
      <Dialog
        open={detailEmail !== null}
        onOpenChange={(open) => {
          if (!open) setDetailEmail(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email delivery preview details</DialogTitle>
            <DialogDescription>
              {detailEmail?.workflowName} ·{' '}
              {formatConsoleTimestamp(detailEmail?.timestamp ?? null)}
            </DialogDescription>
          </DialogHeader>
          {detailEmail && (
            <div className="space-y-2.5 rounded-md border border-border bg-surface-subtle/50 p-3 text-xs">
              <div>
                <span className="text-text-secondary">Recipient: </span>
                <span className="font-medium text-text-primary">
                  {detailEmail.recipient}
                </span>
              </div>
              <div>
                <span className="text-text-secondary">Subject: </span>
                <span className="font-medium text-text-primary">
                  {detailEmail.subject}
                </span>
              </div>
              <div>
                <span className="text-text-secondary">Diagnostic: </span>
                <span className="text-text-primary">
                  {detailEmail.detailNote}
                </span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDetailEmail(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
