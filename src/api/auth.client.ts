import { type APIRequestContext } from '@playwright/test';
import { type NewAccount } from '@data/users';

/** Returns the response unchecked, so a test can also expect a refusal. */
export const signUp = (request: APIRequestContext, account: NewAccount) =>
  request.post('/api/auth/signup', { data: account });

type Credentials = Pick<NewAccount, 'email' | 'password'> & { code?: string };

export const requestToken = (request: APIRequestContext, { email, password, code }: Credentials) =>
  request.post('/api/auth/token', { data: { email, password, code } });

export const startTwoFactorSetup = (request: APIRequestContext, token: string) =>
  request.post('/api/auth/2fa/setup', { headers: { authorization: `Bearer ${token}` } });
