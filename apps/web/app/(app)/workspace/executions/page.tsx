import * as React from 'react';
import { Skeleton } from '@pathixo/ui';
import { ExecutionsDashboard } from './_components/executions-dashboard';

export default function ExecutionsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <ExecutionsDashboard />
    </React.Suspense>
  );
}
