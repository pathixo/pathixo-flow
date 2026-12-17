import type { Metadata } from 'next';
import { WorkspaceNotFound } from '../_components/workspace-not-found';

export const metadata: Metadata = {
  title: 'Page not found',
};

/**
 * Covers unmatched `/workspace/*` URLs. Route-group boundaries are not
 * reached for URLs that never match a segment, so the `workspace` segment
 * needs its own boundary to keep the console shell.
 */
export default function WorkspaceNotFoundRoute() {
  return <WorkspaceNotFound />;
}
