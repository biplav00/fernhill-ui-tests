import { test as base } from '@playwright/test';
import { HeaderComponent } from '@components/header.component';
import { AccountPage } from '@pages/account/account.page';
import { LoginPage } from '@pages/auth/login.page';

type PageFixtures = {
  loginPage: LoginPage;
  accountPage: AccountPage;
  header: HeaderComponent;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  header: async ({ page }, use) => use(new HeaderComponent(page)),
});
