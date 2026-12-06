import type { Metadata } from 'next';
import { WorkspaceNotFound } from './_components/workspace-not-found';

export const metadata: Metadata = {
  title: 'Page not found',
};

/** Covers `notFound()` calls raised anywhere inside the console group. */
export default function AppNotFound() {
  return <WorkspaceNotFound />;
}
