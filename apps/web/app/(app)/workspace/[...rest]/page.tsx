import { notFound } from 'next/navigation';

/**
 * Catch-all for unmatched `/workspace/*` URLs. Next.js resolves plain
 * unmatched URLs against the root boundary, so a catch-all that raises
 * `notFound()` is what keeps 404s inside the console shell. Static child
 * routes (`whatsapp`, `email`, …) still take precedence.
 */
export default function WorkspaceCatchAll() {
  notFound();
}
