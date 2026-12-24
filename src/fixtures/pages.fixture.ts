import { test as base } from '@playwright/test';
import { FooterComponent } from '@components/footer.component';
import { HeaderComponent } from '@components/header.component';
import { AccountPage } from '@pages/account/account.page';
import { ConfirmPage } from '@pages/auth/confirm.page';
import { LoginPage } from '@pages/auth/login.page';
import { PretendIdPage } from '@pages/auth/pretend-id.page';
import { SignupPage } from '@pages/auth/signup.page';
import { HelpPage } from '@pages/shop/help.page';

type PageFixtures = {
  loginPage: LoginPage;
  signupPage: SignupPage;
  confirmPage: ConfirmPage;
  pretendIdPage: PretendIdPage;
  accountPage: AccountPage;
  helpPage: HelpPage;
  header: HeaderComponent;
  footer: FooterComponent;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  confirmPage: async ({ page }, use) => use(new ConfirmPage(page)),
  pretendIdPage: async ({ page }, use) => use(new PretendIdPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  helpPage: async ({ page }, use) => use(new HelpPage(page)),
  header: async ({ page }, use) => use(new HeaderComponent(page)),
  footer: async ({ page }, use) => use(new FooterComponent(page)),
});
