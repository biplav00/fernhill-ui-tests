import { type APIRequestContext } from '@playwright/test';
import { type NewProduct, type TestProduct } from '@data/products';
import { type TestUser, uniqueName } from '@data/users';

/** The app has no way to delete a user, so each one is unique and stays until the Lab reset. */
export async function createUser(
  request: APIRequestContext,
  options: { confirmed?: boolean; twoFactor?: boolean; role?: 'admin' } = {},
): Promise<TestUser> {
  const name = uniqueName();
  const response = await request.post('/api/lab/users', { data: { name, ...options } });
  if (!response.ok()) throw new Error(`Could not create a test user: ${response.status()} ${await response.text()}`);
  const { email, password, totpSecret, token } = await response.json();
  return { name, email, password, totpSecret, token };
}

export async function createProduct(request: APIRequestContext, product: NewProduct): Promise<TestProduct> {
  const response = await request.post('/api/lab/products', { data: product });
  if (!response.ok()) throw new Error(`Could not create a product: ${response.status()} ${await response.text()}`);
  const { id, name } = await response.json();
  return { id, name };
}
