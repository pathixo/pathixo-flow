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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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
      return;
    }

    setErrors({});
    // Temporary frontend flow until backend POST /api/auth/login is wired
    router.push('/workspace');
  };

  return (
    <Card className="border-[#25272B] bg-[#101113] shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle as="h1" className="text-xl font-semibold tracking-tight text-white">
          Sign in to Flow
        </CardTitle>
        <CardDescription className="text-sm text-[#A0A2A8]">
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
                className="text-xs font-medium text-[#D9774F] hover:text-[#E58B65] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9774F]"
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
              className="h-4 w-4 rounded border border-border bg-surface-subtle accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            />
            <label
              htmlFor="login-remember"
              className="text-xs text-text-secondary select-none cursor-pointer"
            >
              Remember this device
            </label>
          </div>

          <Button
            type="submit"
            className="w-full bg-white text-[#08090A] hover:bg-neutral-200 font-semibold"
          >
            Sign in to workspace
          </Button>
        </form>

        <div className="border-t border-[#1E2024] pt-4 text-center text-xs text-[#A0A2A8]">
          Need an account?{' '}
          <Link
            href="/signup"
            className="font-medium text-[#D9774F] hover:text-[#E58B65] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9774F]"
          >
            Create account
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
