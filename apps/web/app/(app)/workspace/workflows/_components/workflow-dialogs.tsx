'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, MessageCircle, Plus } from 'lucide-react';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@pathixo/ui';
import { formatConsoleTimestamp } from '@/lib/services/demo-storage';
import type {
  WorkflowItem,
  WorkflowStarterTemplate,
} from '@/lib/services/workflows';

interface WorkflowTemplatesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templates: WorkflowStarterTemplate[];
  onUseTemplate: (template: WorkflowStarterTemplate) => void;
}

export function WorkflowTemplatesDialog({
  open,
  onOpenChange,
  templates,
  onUseTemplate,
}: WorkflowTemplatesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Workflow starter templates (demo)</DialogTitle>
          <DialogDescription>
            Seed a pre-configured workflow into this workspace session with consent and retry defaults.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {templates.map((tpl) => {
            const isWhatsApp = tpl.channel === 'WhatsApp';
            return (
              <div
                key={tpl.id}
                className="flex flex-col gap-3 rounded-md border border-border bg-surface-subtle/40 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-text-primary">
                      {tpl.name}
                    </span>
                    <Badge variant={isWhatsApp ? 'success' : 'default'}>
                      {tpl.channel}
                    </Badge>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {tpl.description}
                  </p>
                  <div className="font-mono text-xs text-text-secondary">
                    {tpl.triggerType} · {tpl.templateName}
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => {
                    onUseTemplate(tpl);
                    onOpenChange(false);
                  }}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  <span>Use recipe</span>
                </Button>
              </div>
            );
          })}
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

interface WorkflowDetailsDialogProps {
  workflow: WorkflowItem | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (workflow: WorkflowItem) => void;
}

export function WorkflowDetailsDialog({
  workflow,
  onOpenChange,
  onEdit,
}: WorkflowDetailsDialogProps) {
  return (
    <Dialog open={workflow !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{workflow?.name ?? 'Workflow details'}</DialogTitle>
          <DialogDescription>
            {workflow?.description}
          </DialogDescription>
        </DialogHeader>

        {workflow && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-2.5 rounded-md border border-border bg-surface-subtle/50 p-3 sm:grid-cols-2">
              <div>
                <div className="text-text-secondary">Channel</div>
                <div className="mt-1 inline-flex items-center gap-1.5 font-medium text-text-primary">
                  {workflow.channel === 'WhatsApp' ? (
                    <MessageCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  ) : (
                    <Mail className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                  )}
                  <span>{workflow.channel}</span>
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Status</div>
                <div className="mt-1">
                  <Badge
                    variant={
                      workflow.status === 'Active'
                        ? 'success'
                        : workflow.status === 'Paused'
                          ? 'warning'
                          : 'default'
                    }
                  >
                    {workflow.status}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Trigger type</div>
                <div className="mt-0.5 font-medium text-text-primary">
                  {workflow.triggerType}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Timing</div>
                <div className="mt-0.5 text-text-primary">
                  {workflow.delaySummary}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-text-secondary">Template</div>
                <div className="mt-0.5 font-mono text-text-primary">
                  {workflow.templateName}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-text-secondary">Condition guard</div>
                <div className="mt-0.5 font-mono text-text-primary">
                  {workflow.conditionSummary}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Last modified</div>
                <div className="mt-0.5 text-text-primary">
                  {formatConsoleTimestamp(workflow.lastModifiedAt)}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Last execution</div>
                <div className="mt-0.5 text-text-primary">
                  {formatConsoleTimestamp(workflow.lastExecutionAt)}
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex-wrap justify-between gap-2">
          {workflow && (
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/workspace/executions?workflow=${encodeURIComponent(workflow.name)}`}
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center gap-1.5"
              >
                <span>View execution history</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          )}
          <div className="flex items-center gap-2">
            {workflow && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(workflow);
                }}
              >
                Edit workflow
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
