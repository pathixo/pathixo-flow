import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@pathixo/ui';

export default function VerifyEmailPage() {
  return (
    <Card className="shadow-xs">
      <CardHeader className="space-y-2 text-center items-center">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-brand-subtle text-brand"
          aria-hidden="true"
        >
          <MailCheck className="h-5 w-5" />
        </div>
        <CardTitle as="h1" className="text-xl font-semibold tracking-tight text-text-primary">
          Email verification
        </CardTitle>
        <CardDescription className="text-sm text-text-secondary">
          Account email verification will connect to the backend auth service once{' '}
          <code className="font-mono text-xs">POST /api/auth/verify-email</code> is wired.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        <Button asChild variant="primary" className="w-full">
          <Link href="/login">Continue to sign in</Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link href="/workspace">Open workspace</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
