'use client';

import * as React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Edit3,
  Eye,
  Mail,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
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
  SEEDED_CONTACTS,
  contactService,
  type ConsentStatus,
  type ContactItem,
  type ContactSaveInput,
} from '@/lib/services/contacts';
import {
  ContactDetailsDialog,
  ContactFormDialog,
  ContactImportDialog,
} from './contact-dialogs';

type SegmentTab =
  | 'all'
  | 'whatsapp'
  | 'email'
  | 'opted_out'
  | 'recent';

const SEGMENT_TABS: { value: SegmentTab; label: string }[] = [
  { value: 'all', label: 'All Contacts' },
  { value: 'whatsapp', label: 'WhatsApp Subscribers' },
  { value: 'email', label: 'Email Subscribers' },
  { value: 'opted_out', label: 'Opted Out' },
  { value: 'recent', label: 'Recently Added' },
];

const CONSENT_BADGE: Record<
  ConsentStatus,
  { label: string; variant: 'success' | 'destructive' | 'warning' }
> = {
  opted_in: { label: 'Opted in', variant: 'success' },
  opted_out: { label: 'Opted out', variant: 'destructive' },
  pending: { label: 'Pending', variant: 'warning' },
};

const PAGE_SIZE = 6;

export function ContactsDashboard() {
  const { toast } = useConsoleToast();
  const [contacts, setContacts] = React.useState<ContactItem[]>(SEEDED_CONTACTS);
  const [mounted, setMounted] = React.useState(false);
  const [segment, setSegment] = React.useState<SegmentTab>('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [page, setPage] = React.useState(1);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingContactId, setEditingContactId] = React.useState<string | null>(
    null
  );
  const [importOpen, setImportOpen] = React.useState(false);
  const [detailsContactId, setDetailsContactId] = React.useState<string | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = React.useState<ContactItem | null>(
    null
  );

  const editingContact = editingContactId
    ? contacts.find((c) => c.id === editingContactId) ?? null
    : null;
  const detailsContact = detailsContactId
    ? contacts.find((c) => c.id === detailsContactId) ?? null
    : null;

  React.useEffect(() => {
    setContacts(contactService.load());
    setMounted(true);
  }, []);

  React.useEffect(() => {
    setPage(1);
  }, [segment, searchQuery]);

  const filteredContacts = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return contacts.filter((c) => {
      if (segment === 'whatsapp' && c.whatsappConsent !== 'opted_in') {
        return false;
      }
      if (segment === 'email' && c.emailConsent !== 'opted_in') {
        return false;
      }
      if (
        segment === 'opted_out' &&
        c.whatsappConsent !== 'opted_out' &&
        c.emailConsent !== 'opted_out'
      ) {
        return false;
      }
      if (segment === 'recent' && c.ageBucket === 'older') {
        return false;
      }
      if (!query) return true;
      return (
        c.name.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [contacts, segment, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredContacts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredContacts.slice(
    pageStart,
    pageStart + PAGE_SIZE
  );

  const whatsappOptIns = contacts.filter(
    (c) => c.whatsappConsent === 'opted_in'
  ).length;
  const emailSubscribers = contacts.filter(
    (c) => c.emailConsent === 'opted_in'
  ).length;
  const newContacts30d = contacts.filter((c) => c.ageBucket !== 'older').length;

  const handleSaveContact = (
    input: ContactSaveInput,
    editingId: string | null
  ) => {
    if (editingId) {
      setContacts((prev) => contactService.update(prev, editingId, input));
      toast({
        tone: 'success',
        title: 'Contact updated (demo)',
        description: `Updated profile and consent state for ${input.name}.`,
      });
    } else {
      setContacts((prev) => contactService.create(prev, input));
      toast({
        tone: 'success',
        title: 'Contact added (demo)',
        description: `Added ${input.name} with independent channel consent.`,
      });
    }
  };

  const handleImportRows = (rows: ContactSaveInput[]) => {
    setContacts((prev) => contactService.importRows(prev, rows));
    toast({
      tone: 'success',
      title: 'CSV contacts imported (demo)',
      description: `Imported ${rows.length} contact rows into session state.`,
    });
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    const deletedId = deleteTarget.id;
    const deletedName = deleteTarget.name;
    setContacts((prev) => contactService.remove(prev, deletedId));
    if (detailsContactId === deletedId) {
      setDetailsContactId(null);
    }
    if (editingContactId === deletedId) {
      setEditingContactId(null);
    }
    setDeleteTarget(null);
    toast({
      tone: 'info',
      title: 'Contact deleted',
      description: `Removed ${deletedName} from demo directory.`,
    });
  };

  const kpiCards = [
    {
      label: 'Total Contacts',
      value: contacts.length,
      sublabel: 'Scoped to workspace',
      icon: Users,
      iconClass: 'bg-brand-subtle text-brand',
    },
    {
      label: 'WhatsApp Opt-ins',
      value: whatsappOptIns,
      sublabel: 'Explicit WhatsApp consent',
      icon: MessageCircle,
      iconClass: 'bg-success-bg text-success',
    },
    {
      label: 'Email Subscribers',
      value: emailSubscribers,
      sublabel: 'Explicit Email consent',
      icon: Mail,
      iconClass: 'bg-surface-subtle text-text-secondary',
    },
    {
      label: 'New Contacts (30 days)',
      value: newContacts30d,
      sublabel: 'Recent additions',
      icon: UserPlus,
      iconClass: 'bg-warning-bg text-warning',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
              Contacts
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-text-primary shadow-xs">
              <Database className="h-3 w-3 text-brand" aria-hidden="true" />
              <span>Demo dataset</span>
            </span>
          </div>
          <p className="text-sm text-text-secondary">
            Manage your customers and messaging recipients with separate channel consent.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setContacts(contactService.reset());
              toast({
                tone: 'info',
                title: 'Demo contacts restored',
                description: 'Reset contact directory to seeded RFC test data.',
              });
            }}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              contactService.exportCsv(filteredContacts);
              toast({
                tone: 'success',
                title: 'Contacts CSV exported',
                description: `Downloaded ${filteredContacts.length} contact records.`,
              });
            }}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Export</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setImportOpen(true)}
          >
            <Upload className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Import Contacts</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingContactId(null);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Contact</span>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <section
        aria-label="Contact summary metrics"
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

      {/* Contacts Table */}
      <Card className="shadow-xs">
        <CardHeader className="space-y-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <Users className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Customer directory
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  WhatsApp and Email consent are tracked independently for policy compliance.
                </p>
              </div>
            </div>

            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search contacts</span>
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, phone, tag..."
                className="h-8 w-full rounded-md border border-border bg-surface-subtle pl-8 pr-3 text-xs text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </label>
          </div>

          <div
            role="group"
            aria-label="Filter contacts by segment"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5 w-fit"
          >
            {SEGMENT_TABS.map((tab) => {
              const selected = segment === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSegment(tab.value)}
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
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : paginatedRows.length === 0 ? (
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No matching contacts"
              headingLevel="h3"
              description="Try clearing the search query or switching to All Contacts."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSegment('all');
                    setSearchQuery('');
                  }}
                >
                  Show all contacts
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead>WhatsApp Consent</TableHead>
                    <TableHead>Email Consent</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium text-text-primary whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailsContactId(row.id)}
                          className="cursor-pointer hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                        >
                          {row.name}
                        </button>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-text-secondary whitespace-nowrap">
                        {row.phone || '—'}
                      </TableCell>
                      <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                        {row.email || '—'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {row.tags.map((tag) => (
                            <Badge key={tag} variant="secondary">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={CONSENT_BADGE[row.whatsappConsent].variant}>
                          {CONSENT_BADGE[row.whatsappConsent].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={CONSENT_BADGE[row.emailConsent].variant}>
                          {CONSENT_BADGE[row.emailConsent].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                        {formatConsoleTimestamp(row.createdAt, true)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailsContactId(row.id)}
                            aria-label={`View profile for ${row.name}`}
                            title="View contact details"
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingContactId(row.id);
                              setFormOpen(true);
                            }}
                            aria-label={`Edit ${row.name}`}
                            title="Edit contact"
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            aria-label={`Delete ${row.name}`}
                            title="Delete contact"
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-danger hover:bg-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-text-secondary">
                <span className="tabular-nums">
                  Showing {pageStart + 1}–
                  {Math.min(pageStart + PAGE_SIZE, filteredContacts.length)} of{' '}
                  {filteredContacts.length} contacts
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="ml-1">Prev</span>
                  </Button>
                  <span className="font-mono text-xs tabular-nums text-text-primary px-1">
                    {safePage} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage >= totalPages}
                  >
                    <span className="mr-1">Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ContactFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingContact={editingContact}
        onSave={handleSaveContact}
      />

      <ContactImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImport={handleImportRows}
      />

      <ContactDetailsDialog
        contact={detailsContact}
        onOpenChange={(open) => {
          if (!open) setDetailsContactId(null);
        }}
        onEdit={(cnt) => {
          setEditingContactId(cnt.id);
          setFormOpen(true);
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete contact?"
        description={`Remove "${deleteTarget?.name ?? ''}" from this workspace session?`}
        confirmLabel="Delete contact"
        destructive
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
