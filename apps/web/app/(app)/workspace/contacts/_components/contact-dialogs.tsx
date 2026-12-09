'use client';

import * as React from 'react';
import { FileSpreadsheet, Mail, MessageCircle, Upload } from 'lucide-react';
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
  ConsentStatus,
  ContactItem,
  ContactSaveInput,
} from '@/lib/services/contacts';

interface ContactFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingContact: ContactItem | null;
  onSave: (input: ContactSaveInput, editingId: string | null) => void;
}

const CONSENT_OPTIONS: { value: ConsentStatus; label: string }[] = [
  { value: 'pending', label: 'Pending / Unknown' },
  { value: 'opted_in', label: 'Opted in (Verified)' },
  { value: 'opted_out', label: 'Opted out (Suppressed)' },
];

export function ContactFormDialog({
  open,
  onOpenChange,
  editingContact,
  onSave,
}: ContactFormDialogProps) {
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [tagsRaw, setTagsRaw] = React.useState('');
  const [whatsappConsent, setWhatsappConsent] =
    React.useState<ConsentStatus>('pending');
  const [emailConsent, setEmailConsent] =
    React.useState<ConsentStatus>('pending');
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingContact) {
      setName(editingContact.name);
      setPhone(editingContact.phone);
      setEmail(editingContact.email);
      setTagsRaw(editingContact.tags.join(', '));
      setWhatsappConsent(editingContact.whatsappConsent);
      setEmailConsent(editingContact.emailConsent);
    } else {
      setName('');
      setPhone('+1 (202) 555-0190');
      setEmail('');
      setTagsRaw('inbound-lead');
      setWhatsappConsent('pending');
      setEmailConsent('pending');
    }
  }, [open, editingContact]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setError('Provide at least a phone number or email address.');
      return;
    }
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave(
      {
        name,
        phone,
        email,
        tags,
        whatsappConsent,
        emailConsent,
      },
      editingContact ? editingContact.id : null
    );
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editingContact ? 'Edit contact' : 'Add contact'}
          </DialogTitle>
          <DialogDescription>
            Store WhatsApp and Email consent independently. Having an identifier does not grant messaging opt-in.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-bg px-3 py-2 text-danger"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="cnt-name"
              className="mb-1 block font-medium text-text-primary"
            >
              Full name
            </label>
            <input
              id="cnt-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cnt-phone"
                className="mb-1 block font-medium text-text-primary"
              >
                Phone (test format)
              </label>
              <input
                id="cnt-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (202) 555-0100"
                className="h-9 w-full rounded-md border border-border bg-surface px-3 font-mono text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </div>

            <div>
              <label
                htmlFor="cnt-email"
                className="mb-1 block font-medium text-text-primary"
              >
                Email address
              </label>
              <input
                id="cnt-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cnt-tags"
              className="mb-1 block font-medium text-text-primary"
            >
              Tags (comma separated)
            </label>
            <input
              id="cnt-tags"
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="inbound-lead, priority"
              className="h-9 w-full rounded-md border border-border bg-surface px-3 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-md border border-border bg-surface-subtle/50 p-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cnt-wa-consent"
                className="mb-1 block font-medium text-text-primary"
              >
                WhatsApp consent
              </label>
              <select
                id="cnt-wa-consent"
                value={whatsappConsent}
                onChange={(e) =>
                  setWhatsappConsent(e.target.value as ConsentStatus)
                }
                className="h-8 w-full cursor-pointer rounded-md border border-border bg-surface px-2 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {CONSENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cnt-email-consent"
                className="mb-1 block font-medium text-text-primary"
              >
                Email consent
              </label>
              <select
                id="cnt-email-consent"
                value={emailConsent}
                onChange={(e) =>
                  setEmailConsent(e.target.value as ConsentStatus)
                }
                className="h-8 w-full cursor-pointer rounded-md border border-border bg-surface px-2 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {CONSENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingContact ? 'Save changes' : 'Add contact'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface ContactImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (rows: ContactSaveInput[]) => void;
}

const SAMPLE_CSV = `Taylor Brooks,+1 (202) 555-0191,taylor.brooks@example.com,inbound-lead,opted_in,pending
Morgan Shaw,+1 (202) 555-0192,morgan.shaw@example.com,enterprise,opted_in,opted_in`;

function parseCsvLine(line: string): string[] | null {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  if (inQuotes) {
    return null;
  }

  fields.push(current.trim());
  return fields;
}

export function ContactImportDialog({
  open,
  onOpenChange,
  onImport,
}: ContactImportDialogProps) {
  const [csvText, setCsvText] = React.useState(SAMPLE_CSV);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setCsvText(SAMPLE_CSV);
      setError(null);
    }
  }, [open]);

  const handleImport = () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setError('Paste at least one CSV contact row.');
      return;
    }

    const parsed: ContactSaveInput[] = [];
    for (let i = 0; i < lines.length; i += 1) {
      const fields = parseCsvLine(lines[i]!);
      if (!fields) {
        setError(`Row ${i + 1}: unclosed quote in CSV input.`);
        return;
      }
      if (fields.length > 6) {
        setError(
          `Row ${i + 1}: expected at most 6 fields (Name, Phone, Email, Tag, WA Consent, Email Consent). Wrap values containing commas in double quotes.`
        );
        return;
      }
      const [
        name = '',
        phone = '',
        email = '',
        tag = '',
        wa = 'pending',
        em = 'pending',
      ] = fields;
      if (!name) {
        setError(`Row ${i + 1}: contact name is required.`);
        return;
      }
      if (!phone && !email) {
        setError(
          `Row ${i + 1}: "${name}" must include a phone number or email address.`
        );
        return;
      }
      parsed.push({
        name,
        phone,
        email,
        tags: tag ? [tag] : ['imported'],
        whatsappConsent:
          wa === 'opted_in' || wa === 'opted_out' ? wa : 'pending',
        emailConsent:
          em === 'opted_in' || em === 'opted_out' ? em : 'pending',
      });
    }

    if (parsed.length === 0) {
      setError('No valid rows found. Format: Name, Phone, Email, Tag, WA Consent, Email Consent');
      return;
    }

    onImport(parsed);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Import contacts CSV (demo preview)</DialogTitle>
          <DialogDescription>
            Format per line: Name, Phone, Email, Tag, WhatsApp Consent, Email Consent.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-bg px-3 py-2 text-danger"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview rows below will import into session state</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setCsvText(SAMPLE_CSV);
                setError(null);
              }}
              className="cursor-pointer text-brand hover:underline"
            >
              Load sample RFC rows
            </button>
          </div>

          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 font-mono text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleImport}>
            <Upload className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Import CSV rows</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ContactDetailsDialogProps {
  contact: ContactItem | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (contact: ContactItem) => void;
}

const CONSENT_BADGE_MAP: Record<
  ConsentStatus,
  { label: string; variant: 'success' | 'destructive' | 'warning' }
> = {
  opted_in: { label: 'Opted in', variant: 'success' },
  opted_out: { label: 'Opted out', variant: 'destructive' },
  pending: { label: 'Pending', variant: 'warning' },
};

export function ContactDetailsDialog({
  contact,
  onOpenChange,
  onEdit,
}: ContactDetailsDialogProps) {
  return (
    <Dialog open={contact !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{contact?.name ?? 'Contact profile'}</DialogTitle>
          <DialogDescription>
            Independent consent preferences, associated workflows, and communication logs (fixture).
          </DialogDescription>
        </DialogHeader>

        {contact && (
          <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1 text-xs">
            <div className="grid grid-cols-1 gap-2.5 rounded-md border border-border bg-surface-subtle/50 p-3 sm:grid-cols-2">
              <div>
                <div className="text-text-secondary">Phone</div>
                <div className="mt-0.5 font-mono text-text-primary">
                  {contact.phone || '—'}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Email</div>
                <div className="mt-0.5 text-text-primary">
                  {contact.email || '—'}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">WhatsApp consent</div>
                <div className="mt-1 inline-flex items-center gap-1.5">
                  <MessageCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  <Badge variant={CONSENT_BADGE_MAP[contact.whatsappConsent].variant}>
                    {CONSENT_BADGE_MAP[contact.whatsappConsent].label}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Email consent</div>
                <div className="mt-1 inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                  <Badge variant={CONSENT_BADGE_MAP[contact.emailConsent].variant}>
                    {CONSENT_BADGE_MAP[contact.emailConsent].label}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Created</div>
                <div className="mt-0.5 text-text-primary">
                  {formatConsoleTimestamp(contact.createdAt)}
                </div>
              </div>
              <div>
                <div className="text-text-secondary">Tags</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {contact.tags.length === 0 ? (
                    <span className="text-text-secondary">None</span>
                  ) : (
                    contact.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-text-primary">
                Associated workflows
              </div>
              <div className="flex flex-wrap gap-1.5">
                {contact.associatedWorkflows.length === 0 ? (
                  <span className="text-text-secondary">No workflow enrollments recorded.</span>
                ) : (
                  contact.associatedWorkflows.map((wf) => (
                    <Badge key={wf} variant="default">
                      {wf}
                    </Badge>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-text-primary">
                Recent messaging &amp; execution history
              </div>
              {contact.recentMessages.length === 0 ? (
                <p className="rounded-md border border-border bg-surface-subtle/40 px-3 py-2 text-text-secondary">
                  No fixture dispatches recorded for this contact.
                </p>
              ) : (
                <div className="divide-y divide-border rounded-md border border-border">
                  {contact.recentMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                    >
                      <div>
                        <span className="font-medium text-text-primary">
                          {msg.channel}
                        </span>
                        <span className="ml-2 text-text-secondary">
                          {msg.summary}
                        </span>
                      </div>
                      <span className="text-text-secondary">
                        {formatConsoleTimestamp(msg.timestamp, true)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {contact && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onEdit(contact);
              }}
            >
              Edit contact
            </Button>
          )}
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
