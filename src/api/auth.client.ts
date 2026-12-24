import { type APIRequestContext } from '@playwright/test';
import { type NewAccount } from '@data/users';
import { totp } from '@utils/totp';

/** Returns the response unchecked, so a test can also expect a refusal. */
export const signUp = (request: APIRequestContext, account: NewAccount) =>
  request.post('/api/auth/signup', { data: account });

export const requestToken = (request: APIRequestContext, { email, password }: NewAccount) =>
  request.post('/api/auth/token', { data: { email, password } });

/** Turns on two-factor login through the API, for a user who did not have it from the start. */
export async function enableTwoFactor(request: APIRequestContext, account: NewAccount) {
  const { token } = await (await requestToken(request, account)).json();
  const headers = { authorization: `Bearer ${token}` };
  const { secret } = await (await request.post('/api/auth/2fa/setup', { headers })).json();
  const response = await request.post('/api/auth/2fa/enable', { headers, data: { code: totp(secret) } });
  if (!response.ok()) throw new Error(`Could not turn on two-factor: ${response.status()} ${await response.text()}`);
}
