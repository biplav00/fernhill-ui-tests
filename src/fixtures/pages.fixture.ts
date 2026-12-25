import { test as base } from '@playwright/test';
import { FooterComponent } from '@components/footer.component';
import { HeaderComponent } from '@components/header.component';
import { AccountPage } from '@pages/account/account.page';
import { ConfirmPage } from '@pages/auth/confirm.page';
import { ForgotPage } from '@pages/auth/forgot.page';
import { LoginPage } from '@pages/auth/login.page';
import { PretendIdPage } from '@pages/auth/pretend-id.page';
import { ResetPage } from '@pages/auth/reset.page';
import { SignupPage } from '@pages/auth/signup.page';
import { HelpPage } from '@pages/shop/help.page';
import { HomePage } from '@pages/shop/home.page';
import { ProductPage } from '@pages/shop/product.page';
import { ShopPage } from '@pages/shop/shop.page';

type PageFixtures = {
  loginPage: LoginPage;
  signupPage: SignupPage;
  confirmPage: ConfirmPage;
  pretendIdPage: PretendIdPage;
  forgotPage: ForgotPage;
  resetPage: ResetPage;
  accountPage: AccountPage;
  helpPage: HelpPage;
  homePage: HomePage;
  productPage: ProductPage;
  shopPage: ShopPage;
  header: HeaderComponent;
  footer: FooterComponent;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  confirmPage: async ({ page }, use) => use(new ConfirmPage(page)),
  pretendIdPage: async ({ page }, use) => use(new PretendIdPage(page)),
  forgotPage: async ({ page }, use) => use(new ForgotPage(page)),
  resetPage: async ({ page }, use) => use(new ResetPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  helpPage: async ({ page }, use) => use(new HelpPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  shopPage: async ({ page }, use) => use(new ShopPage(page)),
  header: async ({ page }, use) => use(new HeaderComponent(page)),
  footer: async ({ page }, use) => use(new FooterComponent(page)),
});
