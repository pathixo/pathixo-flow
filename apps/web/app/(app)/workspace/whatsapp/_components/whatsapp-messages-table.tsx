'use client';

import * as React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Inbox,
  MessageSquare,
  Search,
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
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@pathixo/ui';
import {
  formatWhatsappTimestamp,
  type MessageDeliveryStatus,
  type WhatsappActivityRange,
  type WhatsappMessageRecord,
} from '../_data/fixtures';

interface WhatsappMessagesTableProps {
  messages: WhatsappMessageRecord[];
  range: WhatsappActivityRange;
  showFixtures: boolean;
  loading: boolean;
  onEnableFixtures: () => void;
}

type StatusFilter = 'All' | MessageDeliveryStatus;
type DateFilter = 'all' | WhatsappActivityRange;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Delivered', label: 'Delivered' },
  { value: 'Read', label: 'Read' },
  { value: 'Sent', label: 'Sent' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Queued', label: 'Queued' },
];

const DATE_FILTERS: { value: DateFilter; label: string }[] = [
  { value: 'all', label: 'All dates' },
  { value: '24h', label: 'Last 24h' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
];

const STATUS_BADGE_VARIANT: Record<
  MessageDeliveryStatus,
  'success' | 'brand' | 'warning' | 'destructive' | 'default'
> = {
  Delivered: 'success',
  Read: 'brand',
  Sent: 'default',
  Queued: 'warning',
  Failed: 'destructive',
};

const AGE_RANK: Record<WhatsappActivityRange, number> = {
  '24h': 1,
  '7d': 2,
  '30d': 3,
};

const PAGE_SIZE = 5;

export function WhatsappMessagesTable({
  messages,
  range,
  showFixtures,
  loading,
  onEnableFixtures,
}: WhatsappMessagesTableProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('All');
  const [dateFilter, setDateFilter] = React.useState<DateFilter>('all');
  const [page, setPage] = React.useState(1);
  const [selectedMessage, setSelectedMessage] =
    React.useState<WhatsappMessageRecord | null>(null);

  React.useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, dateFilter, range]);

  const filteredMessages = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return messages.filter((msg) => {
      if (statusFilter !== 'All' && msg.status !== statusFilter) {
        return false;
      }

      if (
        dateFilter !== 'all' &&
        AGE_RANK[msg.ageBucket] > AGE_RANK[dateFilter]
      ) {
        return false;
      }

      if (!query) return true;

      return (
        msg.workflow.toLowerCase().includes(query) ||
        msg.recipientMasked.toLowerCase().includes(query) ||
        msg.recipientTestFull.toLowerCase().includes(query) ||
        (msg.templateName ?? '').toLowerCase().includes(query) ||
        msg.messageId.toLowerCase().includes(query) ||
        msg.correlationId.toLowerCase().includes(query)
      );
    });
  }, [messages, searchQuery, statusFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredMessages.slice(pageStart, pageStart + PAGE_SIZE);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setDateFilter('all');
    setPage(1);
  };

  return (
    <>
      <Card className="shadow-xs h-full flex flex-col justify-between">
        <CardHeader className="space-y-3 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
                aria-hidden="true"
              >
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
                  Recent messages
                </CardTitle>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {showFixtures
                    ? 'Masked RFC recipients and delivery state (fixture)'
                    : 'No live WhatsApp messages while disconnected'}
                </p>
              </div>
            </div>

            {showFixtures && !loading && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="relative block w-full sm:w-52">
                  <span className="sr-only">Search WhatsApp messages</span>
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search template, ID..."
                    className="h-8 w-full rounded-md border border-border bg-surface-subtle pl-8 pr-3 text-xs text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  />
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                  <span className="sr-only">Filter by date range</span>
                  <select
                    value={dateFilter}
                    onChange={(e) =>
                      setDateFilter(e.target.value as DateFilter)
                    }
                    className="h-8 cursor-pointer rounded-md border border-border bg-surface-subtle px-2.5 text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {DATE_FILTERS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {showFixtures && !loading && (
            <div
              role="group"
              aria-label="Filter messages by delivery status"
              className="inline-flex flex-wrap items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5 w-fit"
            >
              {STATUS_FILTERS.map((filter) => {
                const selected = statusFilter === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setStatusFilter(filter.value)}
                    className={cn(
                      'cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                      selected
                        ? 'bg-surface text-text-primary shadow-xs'
                        : 'text-text-secondary hover:text-text-primary'
                    )}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          )}
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full" />
              ))}
            </div>
          ) : !showFixtures ? (
            <EmptyState
              icon={<Inbox className="h-5 w-5" />}
              title="No message activity recorded"
              headingLevel="h3"
              description="Inbound and outbound WhatsApp dispatches will stream here once Meta Cloud API and webhook ingestion are active."
              action={
                <Button variant="outline" size="sm" onClick={onEnableFixtures}>
                  Show fixture preview
                </Button>
              }
            />
          ) : paginatedRows.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No matching messages"
              headingLevel="h3"
              description="Try clearing the search term, status filter, or date filter."
              action={
                <Button variant="outline" size="sm" onClick={handleResetFilters}>
                  Reset filters
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Workflow / Template</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRows.map((row) => {
                    const isInbound = row.direction === 'Inbound';
                    return (
                      <TableRow key={row.id}>
                        <TableCell className="whitespace-nowrap">
                          <div className="font-mono text-xs font-medium text-text-primary">
                            {row.recipientMasked}
                          </div>
                          <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-text-secondary">
                            {isInbound ? (
                              <ArrowDownLeft
                                className="h-3 w-3 text-success"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowUpRight
                                className="h-3 w-3 text-brand"
                                aria-hidden="true"
                              />
                            )}
                            <span>{row.direction}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-text-primary">
                            {row.workflow}
                          </div>
                          <div className="mt-0.5 font-mono text-xs text-text-secondary truncate max-w-52">
                            {row.templateName ?? 'session_reply'} · {row.correlationId}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_BADGE_VARIANT[row.status]}>
                            {row.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                          {formatWhatsappTimestamp(row.timestamp)}
                        </TableCell>
                        <TableCell className="text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedMessage(row)}
                            aria-label={`View details for ${row.workflow} (${row.correlationId})`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-text-primary hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            <span>View</span>
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-text-secondary">
                <span className="tabular-nums">
                  {pageStart + 1}–
                  {Math.min(pageStart + PAGE_SIZE, filteredMessages.length)} of{' '}
                  {filteredMessages.length} messages
                </span>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={safePage <= 1}
                    aria-label="Previous page"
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
                    onClick={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={safePage >= totalPages}
                    aria-label="Next page"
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

      <Dialog
        open={selectedMessage !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedMessage(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message delivery inspection</DialogTitle>
            <DialogDescription>
              Typed fixture record showing correlation metadata and delivery state.
            </DialogDescription>
          </DialogHeader>

          {selectedMessage && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-2 rounded-md border border-border bg-surface-subtle/50 p-3 sm:grid-cols-2">
                <div>
                  <div className="text-text-secondary">Workflow</div>
                  <div className="mt-0.5 font-medium text-text-primary">
                    {selectedMessage.workflow}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Delivery status</div>
                  <div className="mt-1">
                    <Badge variant={STATUS_BADGE_VARIANT[selectedMessage.status]}>
                      {selectedMessage.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Test recipient</div>
                  <div className="mt-0.5 font-mono text-text-primary">
                    {selectedMessage.recipientTestFull}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Direction</div>
                  <div className="mt-0.5 font-medium text-text-primary">
                    {selectedMessage.direction}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Template</div>
                  <div className="mt-0.5 font-mono text-text-primary">
                    {selectedMessage.templateName ?? 'None (in-session reply)'}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Timestamp</div>
                  <div className="mt-0.5 text-text-primary">
                    {formatWhatsappTimestamp(selectedMessage.timestamp)}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Correlation ID</div>
                  <div className="mt-0.5 font-mono text-text-primary">
                    {selectedMessage.correlationId}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Message ID</div>
                  <div className="mt-0.5 font-mono text-text-primary">
                    {selectedMessage.messageId}
                  </div>
                </div>
              </div>

              {selectedMessage.errorDetail && (
                <div className="rounded-md border border-danger/30 bg-danger/5 p-3 text-danger">
                  <div className="font-semibold">Failure diagnostic</div>
                  <p className="mt-1 text-text-primary">
                    {selectedMessage.errorDetail}
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedMessage(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
