'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@pathixo/ui';
import { AuthField, isValidEmail } from '../_components/auth-field';

interface LoginErrors {
  email?: string;
  password?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [rememberDevice, setRememberDevice] = React.useState(false);
  const [errors, setErrors] = React.useState<LoginErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [nextPath, setNextPath] = React.useState<string | null>(null);

  React.useEffect(() => {
    const rawNext = new URLSearchParams(window.location.search).get('next');
    if (rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')) {
      setNextPath(rawNext);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: LoginErrors = {};

    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Enter your password.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError(null);
      return;
    }

    setErrors({});
    setFormError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberDevice }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        setFormError(
          data?.error?.message ?? 'Unable to sign in. Please try again.'
        );
        return;
      }

      const rawNext = new URLSearchParams(window.location.search).get('next');
      const safeNext =
        rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')
          ? rawNext
          : '/workspace';
      router.push(safeNext);
      router.refresh();
    } catch {
      setFormError('Network error while signing in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle as="h1" className="text-xl font-semibold tracking-tight text-text-primary">
          Sign in to Flow
        </CardTitle>
        <CardDescription className="text-sm text-text-secondary">
          Enter your credentials to open the Pathixo Flow console.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthField
            id="login-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...(errors.email ? { error: errors.email } : {})}
          />

          <AuthField
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
            required
            showPasswordToggle
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            labelRight={
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-brand hover:text-brand-hover hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Forgot password?
              </Link>
            }
            {...(errors.password ? { error: errors.password } : {})}
          />

          <div className="flex items-center gap-2">
            <input
              id="login-remember"
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border border-border bg-surface-subtle accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            />
            <label
              htmlFor="login-remember"
              className="text-xs text-text-secondary select-none cursor-pointer"
            >
              Remember this device
            </label>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-bg px-3 py-2 text-xs text-danger"
            >
              {formError}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign in to workspace'}
          </Button>
        </form>

        <div className="border-t border-border-subtle pt-4 text-center text-xs text-text-secondary">
          Need an account?{' '}
          <Link
            href={
              nextPath
                ? `/signup?next=${encodeURIComponent(nextPath)}`
                : '/signup'
            }
            className="font-medium text-brand hover:text-brand-hover hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Create account
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
