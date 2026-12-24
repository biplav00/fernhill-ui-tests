import { type Page } from '@playwright/test';

export class AccountPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get heading() {
    return this.main.getByRole('heading', { name: 'Account', exact: true });
  }
  get loginRequired() {
    return this.main.getByRole('heading', { name: 'Log in first' });
  }
  get loginLink() {
    return this.main.getByRole('link', { name: 'Log in' });
  }

  async goto() {
    await this.page.goto('/account');
  }
}
