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
import { AuthField } from '../_components/auth-field';

interface ResetErrors {
  password?: string;
  confirm?: string;
}

export default function ResetPasswordPage() {
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [errors, setErrors] = React.useState<ResetErrors>({});
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: ResetErrors = {};

    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (confirm !== password) {
      nextErrors.confirm = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted(true);
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="space-y-1">
        <CardTitle as="h1" className="text-xl font-semibold tracking-tight text-text-primary">
          Set a new password
        </CardTitle>
        <CardDescription className="text-sm text-text-secondary">
          Choose a strong password for your Pathixo Flow workspace account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {submitted ? (
          <div className="rounded-md border border-border bg-surface-subtle p-4 text-sm text-text-primary space-y-2">
            <p className="font-medium">Password validation passed (UI shell)</p>
            <p className="text-xs text-text-secondary">
              Password updates will be persisted once the backend{' '}
              <code className="font-mono">POST /api/auth/reset-password</code> endpoint is wired.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <AuthField
              id="reset-password"
              label="New password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              required
              showPasswordToggle
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              {...(errors.password ? { error: errors.password } : {})}
            />
            <AuthField
              id="reset-confirm"
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter password"
              required
              showPasswordToggle
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              {...(errors.confirm ? { error: errors.confirm } : {})}
            />
            <Button type="submit" variant="primary" className="w-full">
              Update password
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
