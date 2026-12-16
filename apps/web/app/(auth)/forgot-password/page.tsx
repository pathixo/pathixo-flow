'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@pathixo/ui';
import { AuthField, isValidEmail } from '../_components/auth-field';

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState<string | undefined>();
  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid work email address.');
      return;
    }
    setError(undefined);
    setSubmitting(true);
    try {
      const response = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        setError(data?.error?.message ?? 'Unable to request password reset.');
        return;
      }
      setSubmitted(true);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="space-y-1">
        <CardTitle as="h1" className="text-xl font-semibold tracking-tight text-text-primary">
          Reset your password
        </CardTitle>
        <CardDescription className="text-sm text-text-secondary">
          Enter your account email to request a password reset link.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {submitted ? (
          <div className="rounded-md border border-border bg-surface-subtle p-4 text-sm text-text-primary space-y-2">
            <p className="font-medium">Reset request recorded (UI shell)</p>
            <p className="text-xs text-text-secondary">
              Once the backend auth service is connected, a password reset link will be sent to{' '}
              <span className="font-medium text-text-primary">{email.trim()}</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <AuthField
              id="forgot-email"
              label="Work email"
              type="email"
              autoComplete="email"
              placeholder="operator@company.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...(error ? { error } : {})}
            />
            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? 'Sending...' : 'Send reset link'}
            </Button>
          </form>
        )}

        <div className="text-center">
          <Link
            href="/login"
            className="text-xs font-medium text-brand hover:text-brand-hover hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Back to sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
