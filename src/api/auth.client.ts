import { type APIRequestContext } from '@playwright/test';
import { type NewAccount } from '@data/users';
import { totp } from '@utils/totp';
import { resetLink } from './mail.client';

type Credentials = Pick<NewAccount, 'email' | 'password'> & { code?: string };

/** Returns the response unchecked, so a test can also expect a refusal. */
export const signUp = (request: APIRequestContext, account: NewAccount) =>
  request.post('/api/auth/signup', { data: account });

export const requestToken = (request: APIRequestContext, { email, password, code }: Credentials) =>
  request.post('/api/auth/token', { data: { email, password, code } });

export const startTwoFactorSetup = (request: APIRequestContext, token: string) =>
  request.post('/api/auth/2fa/setup', { headers: { authorization: `Bearer ${token}` } });

/** Turns on two-factor login through the API, for a user who did not have it from the start. */
export async function enableTwoFactor(request: APIRequestContext, account: NewAccount) {
  const { token } = await (await requestToken(request, account)).json();
  const headers = { authorization: `Bearer ${token}` };
  const { secret } = await (await request.post('/api/auth/2fa/setup', { headers })).json();
  const response = await request.post('/api/auth/2fa/enable', { headers, data: { code: totp(secret) } });
  if (!response.ok()) throw new Error(`Could not turn on two-factor: ${response.status()} ${await response.text()}`);
}

export const getMe = (request: APIRequestContext, token: string) =>
  request.get('/api/auth/me', { headers: { authorization: `Bearer ${token}` } });

/** Asks for a password reset and returns the link from the email. */
export async function createResetLink(request: APIRequestContext, email: string, olderLink?: string) {
  const response = await request.post('/api/auth/forgot', { data: { email } });
  if (!response.ok()) throw new Error(`Could not request a reset: ${response.status()} ${await response.text()}`);
  return resetLink(request, email, olderLink);
}

/** Takes any emailed link, and returns the response unchecked. */
export const resetPassword = (request: APIRequestContext, link: string, password: string) =>
  request.post('/api/auth/reset', { data: { token: new URL(link).searchParams.get('token'), password } });
