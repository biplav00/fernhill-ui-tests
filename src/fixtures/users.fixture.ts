import { test as base } from '@playwright/test';
import { createUser } from '@api/lab.client';
import { type TestUser } from '@data/users';

type UserFixtures = {
  user: TestUser;
  unconfirmedUser: TestUser;
  twoFactorUser: TestUser & { totpSecret: string };
};

export const test = base.extend<UserFixtures>({
  user: async ({ request }, use) => use(await createUser(request)),
  unconfirmedUser: async ({ request }, use) => use(await createUser(request, { confirmed: false })),
  twoFactorUser: async ({ request }, use) => {
    const user = await createUser(request, { twoFactor: true });
    await use({ ...user, totpSecret: user.totpSecret! });
  },
});
