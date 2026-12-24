import { randomUUID } from 'node:crypto';

export type TestUser = { name: string; email: string; password: string; totpSecret: string | null };

export const uniqueName = () => `Test ${randomUUID()}`;
export const unregisteredEmail = () => `nobody-${randomUUID()}@example.test`;
