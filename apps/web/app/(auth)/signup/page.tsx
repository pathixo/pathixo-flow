'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Circle } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  cn,
} from '@pathixo/ui';
import { AuthField, isValidEmail } from '../_components/auth-field';

const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (pw: string) => pw.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'At least one uppercase letter (A-Z)',
    test: (pw: string) => /[A-Z]/.test(pw),
  },
  {
    id: 'lowercase',
    label: 'At least one lowercase letter (a-z)',
    test: (pw: string) => /[a-z]/.test(pw),
  },
  {
    id: 'number',
    label: 'At least one numeric digit (0-9)',
    test: (pw: string) => /[0-9]/.test(pw),
  },
  {
    id: 'special',
    label: 'At least one special character (!@#$...)',
    test: (pw: string) => /[^A-Za-z0-9\s]/.test(pw),
  },
] as const;

interface SignupErrors {
  name?: string;
  email?: string;
  password?: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [errors, setErrors] = React.useState<SignupErrors>({});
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
    const nextErrors: SignupErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Enter your name.';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    const failedRules = PASSWORD_RULES.filter((rule) => !rule.test(password));
    if (failedRules.length > 0) {
      nextErrors.password = `Password must include: ${failedRules
        .map((r) => r.label.toLowerCase())
        .join(', ')}.`;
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
      const response = await fetch('/api/v1/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email, password }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        setFormError(
          data?.error?.message ?? 'Unable to create account. Please try again.'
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
      setFormError('Network error while creating account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle as="h1" className="text-xl font-semibold tracking-tight text-text-primary">
          Create your account
        </CardTitle>
        <CardDescription className="text-sm text-text-secondary">
          Enter your details to open the Pathixo Flow console.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthField
            id="signup-name"
            label="Name"
            type="text"
            autoComplete="name"
            placeholder="Alex Rivera"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            {...(errors.name ? { error: errors.name } : {})}
          />

          <AuthField
            id="signup-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...(errors.email ? { error: errors.email } : {})}
          />

          <div className="space-y-2">
            <AuthField
              id="signup-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter password"
              required
              showPasswordToggle
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              {...(errors.password ? { error: errors.password } : {})}
            />

            {(password.length > 0 || Boolean(errors.password)) && (
              <ul
                aria-label="Password requirements"
                className="grid grid-cols-1 gap-1 pt-1 text-xs"
              >
                {PASSWORD_RULES.map((rule) => {
                  const met = rule.test(password);
                  return (
                    <li
                      key={rule.id}
                      className={cn(
                        'flex items-center gap-1.5',
                        met
                          ? 'text-success'
                          : errors.password
                            ? 'text-danger'
                            : 'text-text-secondary'
                      )}
                    >
                      {met ? (
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      )}
                      <span>{rule.label}</span>
                    </li>
                  );
                })}
              </ul>
            )}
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
            {submitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <div className="border-t border-border-subtle pt-4 text-center text-xs text-text-secondary">
          Already have an account?{' '}
          <Link
            href={
              nextPath
                ? `/login?next=${encodeURIComponent(nextPath)}`
                : '/login'
            }
            className="font-medium text-brand hover:text-brand-hover hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
