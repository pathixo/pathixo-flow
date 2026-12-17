'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Copy,
  Database,
  Edit3,
  Eye,
  FileEdit,
  GitBranch,
  History,
  Layers,
  Mail,
  MessageCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@pathixo/ui';
import { ConfirmDialog } from '../../../_components/confirm-dialog';
import { useConsoleToast } from '../../../_components/console-toast';
import { formatConsoleTimestamp } from '@/lib/services/demo-storage';
import {
  SEEDED_WORKFLOWS,
  WORKFLOW_STARTER_TEMPLATES,
  workflowService,
  type WorkflowChannel,
  type WorkflowItem,
  type WorkflowSaveInput,
  type WorkflowStarterTemplate,
  type WorkflowStatus,
} from '@/lib/services/workflows';
import { WorkflowBuilderDialog } from './workflow-builder-dialog';
import {
  WorkflowDetailsDialog,
  WorkflowTemplatesDialog,
} from './workflow-dialogs';

type CategoryFilter = 'All' | WorkflowStatus;
type ChannelFilter = 'All' | WorkflowChannel;

const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'All', label: 'All Workflows' },
  { value: 'Active', label: 'Active' },
  { value: 'Draft', label: 'Drafts' },
  { value: 'Paused', label: 'Paused' },
  { value: 'Archived', label: 'Archived' },
];

const STATUS_BADGE_VARIANT: Record<
  WorkflowStatus,
  'success' | 'default' | 'warning' | 'secondary'
> = {
  Active: 'success',
  Draft: 'default',
  Paused: 'warning',
  Archived: 'secondary',
};

export function WorkflowsDashboard() {
  const { toast } = useConsoleToast();
  const [workflows, setWorkflows] = React.useState<WorkflowItem[]>(SEEDED_WORKFLOWS);
  const [mounted, setMounted] = React.useState(false);
  const [category, setCategory] = React.useState<CategoryFilter>('All');
  const [channelFilter, setChannelFilter] = React.useState<ChannelFilter>('All');
  const [searchQuery, setSearchQuery] = React.useState('');

  const [builderOpen, setBuilderOpen] = React.useState(false);
  const [editingWorkflow, setEditingWorkflow] =
    React.useState<WorkflowItem | null>(null);
  const [templatesOpen, setTemplatesOpen] = React.useState(false);
  const [detailsWorkflow, setDetailsWorkflow] =
    React.useState<WorkflowItem | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<WorkflowItem | null>(
    null
  );

  React.useEffect(() => {
    setWorkflows(workflowService.load());
    setMounted(true);
  }, []);

  const totalCount = workflows.length;
  const activeCount = workflows.filter((w) => w.status === 'Active').length;
  const draftCount = workflows.filter((w) => w.status === 'Draft').length;
  const failedCount = workflows.filter(
    (w) => w.lastRunState === 'Failed'
  ).length;

  const filteredWorkflows = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return workflows.filter((wf) => {
      if (category !== 'All' && wf.status !== category) return false;
      if (channelFilter !== 'All' && wf.channel !== channelFilter) return false;
      if (!query) return true;
      return (
        wf.name.toLowerCase().includes(query) ||
        wf.description.toLowerCase().includes(query) ||
        wf.triggerType.toLowerCase().includes(query) ||
        wf.templateName.toLowerCase().includes(query)
      );
    });
  }, [workflows, category, channelFilter, searchQuery]);

  const handleSaveWorkflow = (
    input: WorkflowSaveInput,
    editingId: string | null
  ) => {
    if (editingId) {
      setWorkflows((prev) => workflowService.update(prev, editingId, input));
      toast({
        tone: 'success',
        title: 'Workflow updated (demo)',
        description: `"${input.name}" saved to this session as ${input.status}.`,
      });
    } else {
      setWorkflows((prev) => workflowService.create(prev, input));
      toast({
        tone: 'success',
        title: 'Workflow created (demo)',
        description: `"${input.name}" added as ${input.status}. No live jobs dispatched without backend workers.`,
      });
    }
  };

  const handleUseTemplate = (tpl: WorkflowStarterTemplate) => {
    setWorkflows((prev) =>
      workflowService.create(prev, {
        name: tpl.name,
        description: tpl.description,
        channel: tpl.channel,
        triggerType: tpl.triggerType,
        templateName: tpl.templateName,
        conditionSummary: tpl.conditionSummary,
        delaySummary: tpl.delaySummary,
        status: 'Draft',
      })
    );
    toast({
      tone: 'success',
      title: 'Starter template added',
      description: `"${tpl.name}" created in Draft state.`,
    });
  };

  const handleDuplicate = (wf: WorkflowItem) => {
    setWorkflows((prev) => workflowService.duplicate(prev, wf.id));
    toast({
      tone: 'info',
      title: 'Workflow duplicated',
      description: `Created Draft copy of "${wf.name}".`,
    });
  };

  const handleToggleActive = (wf: WorkflowItem) => {
    const nextStatus: WorkflowStatus =
      wf.status === 'Active' ? 'Paused' : 'Active';
    setWorkflows((prev) => workflowService.setStatus(prev, wf.id, nextStatus));
    toast({
      tone: nextStatus === 'Active' ? 'success' : 'info',
      title: `Workflow ${nextStatus.toLowerCase()} (demo)`,
      description: `"${wf.name}" is now marked ${nextStatus}.`,
    });
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    const deletedName = deleteTarget.name;
    setWorkflows((prev) => workflowService.remove(prev, deleteTarget.id));
    setDeleteTarget(null);
    toast({
      tone: 'info',
      title: 'Workflow deleted',
      description: `"${deletedName}" removed from demo workspace.`,
    });
  };

  const handleResetDemo = () => {
    setWorkflows(workflowService.reset());
    toast({
      tone: 'info',
      title: 'Demo workflows restored',
      description: 'Restored default seeded automation workflows.',
    });
  };

  const kpiCards = [
    {
      label: 'Total Workflows',
      value: totalCount,
      sublabel: 'Configured pipelines',
      icon: Layers,
      iconClass: 'bg-brand-subtle text-brand',
    },
    {
      label: 'Active Workflows',
      value: activeCount,
      sublabel: 'Ready for trigger events',
      icon: Play,
      iconClass: 'bg-success-bg text-success',
    },
    {
      label: 'Draft Workflows',
      value: draftCount,
      sublabel: 'Pending activation',
      icon: FileEdit,
      iconClass: 'bg-surface-subtle text-text-secondary',
    },
    {
      label: 'Failed Workflows',
      value: failedCount,
      sublabel: 'Recent run error detected',
      icon: AlertTriangle,
      iconClass: 'bg-danger-bg text-danger',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
              Workflows
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-text-primary shadow-xs">
              <Database className="h-3 w-3 text-brand" aria-hidden="true" />
              <span>Demo dataset</span>
            </span>
          </div>
          <p className="text-sm text-text-secondary">
            Build, manage and monitor your automation pipelines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetDemo}
            title="Restore default demo workflows"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset demo</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTemplatesOpen(true)}
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Templates</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingWorkflow(null);
              setBuilderOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Create Workflow</span>
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <section
        aria-label="Workflow summary statistics"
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

      {/* Main Workflow Table Card */}
      <Card className="shadow-xs">
        <CardHeader className="space-y-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <GitBranch className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Automation workflows
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Edits persist in your browser session until backend persistence lands.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative block w-full sm:w-56">
                <span className="sr-only">Search workflows</span>
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search workflows..."
                  className="h-8 w-full rounded-md border border-border bg-surface-subtle pl-8 pr-3 text-xs text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                />
              </label>

              <label className="inline-flex items-center text-xs text-text-secondary">
                <span className="sr-only">Filter by channel</span>
                <select
                  value={channelFilter}
                  onChange={(e) =>
                    setChannelFilter(e.target.value as ChannelFilter)
                  }
                  className="h-8 cursor-pointer rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <option value="All">All channels</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Email">Email</option>
                </select>
              </label>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="group"
            aria-label="Filter workflows by status"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5 w-fit"
          >
            {CATEGORY_TABS.map((tab) => {
              const selected = category === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(tab.value)}
                  className={cn(
                    'cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    selected
                      ? 'bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent>
          {!mounted ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredWorkflows.length === 0 ? (
            <EmptyState
              icon={<GitBranch className="h-5 w-5" />}
              title="No matching workflows"
              headingLevel="h3"
              description="Try clearing search/status filters or create a new automation workflow."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setCategory('All');
                    setChannelFilter('All');
                    setSearchQuery('');
                  }}
                >
                  Show all workflows
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Modified</TableHead>
                  <TableHead>Last Execution</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWorkflows.map((wf) => {
                  const isWhatsApp = wf.channel === 'WhatsApp';
                  const isActive = wf.status === 'Active';

                  return (
                    <TableRow key={wf.id}>
                      <TableCell className="min-w-60 max-w-xs">
                        <button
                          type="button"
                          onClick={() => setDetailsWorkflow(wf)}
                          className="cursor-pointer text-left font-medium text-text-primary hover:text-brand transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                        >
                          {wf.name}
                        </button>
                        <p className="mt-0.5 text-xs text-text-secondary line-clamp-1">
                          {wf.description}
                        </p>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-xs font-medium text-text-primary whitespace-nowrap">
                          {isWhatsApp ? (
                            <MessageCircle
                              className="h-3.5 w-3.5 text-success"
                              aria-hidden="true"
                            />
                          ) : (
                            <Mail
                              className="h-3.5 w-3.5 text-text-secondary"
                              aria-hidden="true"
                            />
                          )}
                          <span>{wf.channel}</span>
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                        {wf.triggerType}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={STATUS_BADGE_VARIANT[wf.status]}>
                            {wf.status}
                          </Badge>
                          {wf.lastRunState === 'Failed' && (
                            <Badge variant="destructive">Last run failed</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                        {formatConsoleTimestamp(wf.lastModifiedAt, true)}
                      </TableCell>
                      <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                        {formatConsoleTimestamp(wf.lastExecutionAt, true)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailsWorkflow(wf)}
                            aria-label={`View details for ${wf.name}`}
                            title="View details"
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingWorkflow(wf);
                              setBuilderOpen(true);
                            }}
                            aria-label={`Edit ${wf.name}`}
                            title="Edit workflow"
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(wf)}
                            aria-label={
                              isActive
                                ? `Pause ${wf.name}`
                                : `Activate ${wf.name}`
                            }
                            title={isActive ? 'Pause workflow' : 'Activate workflow'}
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            {isActive ? (
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(wf)}
                            aria-label={`Duplicate ${wf.name}`}
                            title="Duplicate workflow"
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <Link
                            href={`/workspace/executions?workflow=${encodeURIComponent(wf.name)}`}
                            aria-label={`View execution history for ${wf.name}`}
                            title="View execution history"
                            className="rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <History className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(wf)}
                            aria-label={`Delete ${wf.name}`}
                            title="Delete workflow"
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-danger hover:bg-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <WorkflowBuilderDialog
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        editingWorkflow={editingWorkflow}
        onSave={handleSaveWorkflow}
      />

      <WorkflowTemplatesDialog
        open={templatesOpen}
        onOpenChange={setTemplatesOpen}
        templates={WORKFLOW_STARTER_TEMPLATES}
        onUseTemplate={handleUseTemplate}
      />

      <WorkflowDetailsDialog
        workflow={detailsWorkflow}
        onOpenChange={(open) => {
          if (!open) setDetailsWorkflow(null);
        }}
        onEdit={(wf) => {
          setEditingWorkflow(wf);
          setBuilderOpen(true);
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete workflow?"
        description={`Remove "${deleteTarget?.name ?? ''}" from this workspace session? Historical execution fixtures remain unaffected.`}
        confirmLabel="Delete workflow"
        destructive
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
