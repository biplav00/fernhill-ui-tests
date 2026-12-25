import { randomUUID } from 'node:crypto';

export type TestUser = { name: string; email: string; password: string; totpSecret: string | null; token: string };

export const uniqueName = () => `Test ${randomUUID()}`;
export const unregisteredEmail = () => `nobody-${randomUUID()}@example.test`;

export type NewAccount = { name: string; email: string; password: string };
export const newAccount = (): NewAccount => ({
  name: uniqueName(),
  email: unregisteredEmail(),
  password: 'New-password-1',
});
