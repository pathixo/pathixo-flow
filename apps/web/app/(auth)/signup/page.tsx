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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: SignupErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Enter your name.';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    // Temporary frontend flow until backend signup API is wired
    router.push('/workspace');
  };

  return (
    <Card className="border-[#25272B] bg-[#101113] shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle as="h1" className="text-xl font-semibold tracking-tight text-white">
          Create your account
        </CardTitle>
        <CardDescription className="text-sm text-[#A0A2A8]">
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
            placeholder="Rohan Jha"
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

          <AuthField
            id="signup-password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            required
            showPasswordToggle
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            {...(errors.password ? { error: errors.password } : {})}
          />

          <Button
            type="submit"
            className="w-full bg-white text-[#08090A] hover:bg-neutral-200 font-semibold"
          >
            Create account
          </Button>
        </form>

        <div className="border-t border-[#1E2024] pt-4 text-center text-xs text-[#A0A2A8]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-[#D9774F] hover:text-[#E58B65] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9774F]"
          >
            Sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
