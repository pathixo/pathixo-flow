export interface AuthEmailDeliveryResult {
  delivered: boolean;
  devToken?: string;
}

/**
 * Auth email delivery boundary.
 *
 * In non-production environments (`development` / `test`), returns a dev handoff
 * token so local browser and test flows can complete verification/reset without
 * an external mail provider. In production without a configured email provider,
 * returns `delivered: false` so callers never falsely claim an email was sent.
 */
export async function deliverAuthTokenEmail(input: {
  purpose: 'password_reset' | 'email_verify';
  toEmail: string;
  rawToken: string;
}): Promise<AuthEmailDeliveryResult> {
  if (process.env.NODE_ENV !== 'production') {
    return {
      delivered: true,
      devToken: input.rawToken,
    };
  }

  return {
    delivered: false,
  };
}
