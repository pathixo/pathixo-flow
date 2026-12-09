'use client';

import * as React from 'react';
import { Check, Mail, MessageCircle } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  cn,
} from '@pathixo/ui';
import type {
  WorkflowChannel,
  WorkflowItem,
  WorkflowSaveInput,
  WorkflowStatus,
  WorkflowTriggerType,
} from '@/lib/services/workflows';

interface WorkflowBuilderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingWorkflow: WorkflowItem | null;
  onSave: (input: WorkflowSaveInput, editingId: string | null) => void;
}

const TRIGGERS: WorkflowTriggerType[] = [
  'Lead Form Submitted',
  'Webhook Event',
  'Order Created',
  'Scheduled Cron',
  'Manual Trigger',
];

const TEMPLATE_OPTIONS: Record<WorkflowChannel, string[]> = {
  WhatsApp: [
    'lead_acknowledgement_utility',
    'order_confirmation_utility',
    'invoice_payment_notice',
    'appointment_reminder_24h',
    'checkout_recovery_notice',
  ],
  Email: [
    'welcome_onboarding_email',
    'csat_feedback_prompt',
    'invoice_receipt_email',
  ],
};

const DELAY_OPTIONS = [
  'Immediate (0m delay)',
  '15m delay after trigger',
  '2h delay after idle event',
  'Daily at 09:00 UTC',
  '24h before event time',
];

const STEP_LABELS = [
  '1. Basics & Channel',
  '2. Trigger & Rules',
  '3. Message & Timing',
];

export function WorkflowBuilderDialog({
  open,
  onOpenChange,
  editingWorkflow,
  onSave,
}: WorkflowBuilderDialogProps) {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [channel, setChannel] = React.useState<WorkflowChannel>('WhatsApp');
  const [triggerType, setTriggerType] =
    React.useState<WorkflowTriggerType>('Lead Form Submitted');
  const [conditionSummary, setConditionSummary] = React.useState(
    'whatsapp_consent == opted_in && source != duplicate'
  );
  const [templateName, setTemplateName] = React.useState(
    'lead_acknowledgement_utility'
  );
  const [delaySummary, setDelaySummary] = React.useState(
    'Immediate (0m delay)'
  );
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setStep(0);
    setError(null);
    if (editingWorkflow) {
      setName(editingWorkflow.name);
      setDescription(editingWorkflow.description);
      setChannel(editingWorkflow.channel);
      setTriggerType(editingWorkflow.triggerType);
      setConditionSummary(editingWorkflow.conditionSummary);
      setTemplateName(editingWorkflow.templateName);
      setDelaySummary(editingWorkflow.delaySummary);
    } else {
      setName('');
      setDescription('');
      setChannel('WhatsApp');
      setTriggerType('Lead Form Submitted');
      setConditionSummary('whatsapp_consent == opted_in && source != duplicate');
      setTemplateName('lead_acknowledgement_utility');
      setDelaySummary('Immediate (0m delay)');
    }
  }, [open, editingWorkflow]);

  const handleChannelChange = (nextChannel: WorkflowChannel) => {
    setChannel(nextChannel);
    const available = TEMPLATE_OPTIONS[nextChannel];
    if (!available.includes(templateName)) {
      setTemplateName(available[0] ?? 'default_template');
    }
    if (nextChannel === 'Email' && conditionSummary.includes('whatsapp_consent')) {
      setConditionSummary('email_consent == opted_in');
    } else if (
      nextChannel === 'WhatsApp' &&
      conditionSummary.includes('email_consent')
    ) {
      setConditionSummary('whatsapp_consent == opted_in');
    }
  };

  const handleStepSave = (targetStatus: WorkflowStatus) => {
    if (!name.trim()) {
      setStep(0);
      setError('Workflow name is required.');
      return;
    }
    if (!description.trim()) {
      setStep(0);
      setError('Add a concise operational description for this workflow.');
      return;
    }

    onSave(
      {
        name,
        description,
        channel,
        triggerType,
        templateName,
        conditionSummary,
        delaySummary,
        status: targetStatus,
      },
      editingWorkflow ? editingWorkflow.id : null
    );
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {editingWorkflow ? 'Edit workflow' : 'Create workflow'}
          </DialogTitle>
          <DialogDescription>
            Configure automation pipeline steps, channel policy guards, and timing (saved locally in session).
          </DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div
          aria-label="Workflow configuration steps"
          className="grid grid-cols-3 gap-1.5 rounded-md border border-border bg-surface-subtle p-1"
        >
          {STEP_LABELS.map((label, idx) => {
            const active = step === idx;
            const completed = idx < step;
            return (
              <button
                key={label}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => {
                  setError(null);
                  setStep(idx);
                }}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                  active
                    ? 'bg-surface text-text-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                {completed && (
                  <Check className="h-3 w-3 text-success shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-4 text-xs">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-bg px-3 py-2 text-danger"
            >
              {error}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="wf-name"
                  className="mb-1.5 block font-medium text-text-primary"
                >
                  Workflow name
                </label>
                <input
                  id="wf-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Inbound Lead Acknowledgement"
                  className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="wf-desc"
                  className="mb-1.5 block font-medium text-text-primary"
                >
                  Description
                </label>
                <textarea
                  id="wf-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe when this automation runs and the outcome it expects."
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                />
              </div>

              <div>
                <span className="mb-1.5 block font-medium text-text-primary">
                  Delivery channel
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['WhatsApp', 'Email'] as WorkflowChannel[]).map((opt) => {
                    const selected = channel === opt;
                    const Icon = opt === 'WhatsApp' ? MessageCircle : Mail;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleChannelChange(opt)}
                        className={cn(
                          'flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                          selected
                            ? 'border-brand bg-brand-subtle text-text-primary'
                            : 'border-border bg-surface text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <div>
                          <div className="font-medium text-text-primary">
                            {opt}
                          </div>
                          <div className="text-xs text-text-secondary">
                            {opt === 'WhatsApp'
                              ? 'Meta Cloud API'
                              : 'SES / Resend (Planned)'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="wf-trigger"
                  className="mb-1.5 block font-medium text-text-primary"
                >
                  Trigger source
                </label>
                <select
                  id="wf-trigger"
                  value={triggerType}
                  onChange={(e) =>
                    setTriggerType(e.target.value as WorkflowTriggerType)
                  }
                  className="h-9 w-full cursor-pointer rounded-md border border-border bg-surface px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {TRIGGERS.map((trigger) => (
                    <option key={trigger} value={trigger}>
                      {trigger}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="wf-condition"
                  className="mb-1.5 block font-medium text-text-primary"
                >
                  Condition &amp; branching guard
                </label>
                <input
                  id="wf-condition"
                  type="text"
                  value={conditionSummary}
                  onChange={(e) => setConditionSummary(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-surface px-3 font-mono text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                />
                <p className="mt-1 text-xs text-text-secondary">
                  Executions verify explicit consent and deduplication idempotency keys before dispatch.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="wf-template"
                  className="mb-1.5 block font-medium text-text-primary"
                >
                  Approved message template
                </label>
                <select
                  id="wf-template"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-md border border-border bg-surface px-3 font-mono text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {TEMPLATE_OPTIONS[channel].map((tpl) => (
                    <option key={tpl} value={tpl}>
                      {tpl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="wf-delay"
                  className="mb-1.5 block font-medium text-text-primary"
                >
                  Delay &amp; scheduling policy
                </label>
                <select
                  id="wf-delay"
                  value={delaySummary}
                  onChange={(e) => setDelaySummary(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-md border border-border bg-surface px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {!DELAY_OPTIONS.includes(delaySummary) && delaySummary && (
                    <option value={delaySummary}>{delaySummary}</option>
                  )}
                  {DELAY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-md border border-border bg-surface-subtle/50 p-3 space-y-1">
                <div className="font-medium text-text-primary">
                  Pipeline summary
                </div>
                <div className="text-text-secondary">
                  {channel} via <span className="font-medium text-text-primary">{triggerType}</span> → render{' '}
                  <span className="font-mono text-text-primary">{templateName}</span> → {delaySummary}
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Back
              </Button>
            )}
            {step < STEP_LABELS.length - 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (step === 0 && !name.trim()) {
                    setError('Workflow name is required before continuing.');
                    return;
                  }
                  setError(null);
                  setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1));
                }}
              >
                Next step
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {editingWorkflow ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleStepSave('Draft')}
                >
                  Save as Draft
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleStepSave(editingWorkflow.status)}
                >
                  Save changes
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleStepSave('Draft')}
                >
                  Save as Draft
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleStepSave('Active')}
                >
                  Activate Workflow
                </Button>
              </>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
