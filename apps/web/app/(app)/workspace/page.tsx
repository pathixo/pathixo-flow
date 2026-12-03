import Link from 'next/link';
import { Receipt } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@pathixo/ui';
import {
  CHANNEL_STATUS,
  OVERVIEW_STATS,
  RECENT_EXECUTIONS,
} from './_data/fixtures';

export default function WorkspaceOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">
            Overview
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Workspace summary using typed local fixtures. Live provider data will appear once backend services are connected.
          </p>
        </div>
        <Badge variant="outline">Fixture Data</Badge>
      </div>

      {/* Summary Stat Cards */}
      <section aria-label="Summary metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {OVERVIEW_STATS.map((stat) => (
          <Card key={stat.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-text-secondary">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold tracking-tight text-text-primary">
                {stat.value}
              </div>
              {stat.delta && (
                <p className="mt-1 text-xs text-text-muted">{stat.delta}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Channel Status + Usage Empty State */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-text-primary">
              Channel status
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {CHANNEL_STATUS.map((channel) => (
              <div
                key={channel.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <div className="text-sm font-medium text-text-primary">
                    {channel.name}
                  </div>
                  <div className="text-xs text-text-secondary">
                    {channel.provider} · {channel.lastEvent}
                  </div>
                </div>
                <Badge variant="outline">{channel.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <EmptyState
          icon={<Receipt className="h-5 w-5" />}
          title="Usage & financial ledger"
          description="Billable message counts, rate-card pricing, and client spend attribution will appear here once @pathixo/billing-core is wired."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/workspace/ledger">View ledger</Link>
            </Button>
          }
        />
      </section>

      {/* Recent Executions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-text-primary">
            Recent executions (fixture)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workflow</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Correlation ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {RECENT_EXECUTIONS.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium text-text-primary">
                    {row.workflow}
                  </TableCell>
                  <TableCell className="text-text-secondary">{row.channel}</TableCell>
                  <TableCell className="font-mono text-xs text-text-muted">
                    {row.correlationId}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === 'Succeeded'
                          ? 'success'
                          : row.status === 'Failed'
                            ? 'destructive'
                            : 'warning'
                      }
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-text-secondary">
                    {row.duration}
                  </TableCell>
                  <TableCell className="text-right text-xs text-text-muted">
                    {row.time}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
