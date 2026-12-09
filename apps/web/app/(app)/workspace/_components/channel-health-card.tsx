import Link from 'next/link';
import { ChevronRight, Clock, Mail, MessageCircle, Radio } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  cn,
} from '@pathixo/ui';
import type { ChannelStatusItem } from '../_data/fixtures';

export function ChannelHealthCard({
  channels,
}: {
  channels: ChannelStatusItem[];
}) {
  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand"
            aria-hidden="true"
          >
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <CardTitle as="h2" className="text-sm font-semibold text-text-primary">
              Channel health
            </CardTitle>
            <p className="mt-0.5 text-xs text-text-secondary">
              Provider integration status (fixture)
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {channels.map((channel) => {
          const isWhatsApp = channel.id === 'whatsapp';
          const isNotConnected = channel.status === 'Not connected';

          return (
            <Link
              key={channel.id}
              href={channel.href}
              className={cn(
                'group flex flex-col gap-3 rounded-md border border-border bg-surface p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between',
                'hover:border-brand/40 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand'
              )}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border',
                    isWhatsApp
                      ? 'bg-success-bg text-success'
                      : 'bg-surface-subtle text-text-secondary'
                  )}
                  aria-hidden="true"
                >
                  {isWhatsApp ? (
                    <MessageCircle className="h-4 w-4" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-text-primary group-hover:text-brand transition-colors">
                      {channel.name}
                    </span>
                    <Badge
                      variant={isNotConnected ? 'warning' : 'default'}
                      className="inline-flex items-center gap-1.5"
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          isNotConnected ? 'bg-warning' : 'bg-text-secondary'
                        )}
                        aria-hidden="true"
                      />
                      <span>{channel.status}</span>
                    </Badge>
                  </div>
                  <div className="mt-0.5 text-xs text-text-secondary truncate">
                    {channel.provider} · {channel.activitySummary}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1 text-xs text-text-secondary">
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{channel.lastEvent}</span>
                  </div>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-text-secondary group-hover:text-brand transition-colors">
                <span>Configure</span>
                <ChevronRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
