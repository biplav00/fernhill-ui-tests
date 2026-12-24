import { type APIRequestContext } from '@playwright/test';
import { type NewAccount } from '@data/users';

/** Returns the response unchecked, so a test can also expect a refusal. */
export const signUp = (request: APIRequestContext, account: NewAccount) =>
  request.post('/api/auth/signup', { data: account });

export const requestToken = (request: APIRequestContext, { email, password }: NewAccount) =>
  request.post('/api/auth/token', { data: { email, password } });
