import { type APIRequestContext } from '@playwright/test';
import { type TestUser, uniqueName } from '@data/users';

/** The app has no way to delete a user, so each one is unique and stays until the Lab reset. */
export async function createUser(
  request: APIRequestContext,
  options: { confirmed?: boolean; twoFactor?: boolean } = {},
): Promise<TestUser> {
  const name = uniqueName();
  const response = await request.post('/api/lab/users', { data: { name, ...options } });
  if (!response.ok()) throw new Error(`Could not create a test user: ${response.status()} ${await response.text()}`);
  const { email, password, totpSecret } = await response.json();
  return { name, email, password, totpSecret };
}
