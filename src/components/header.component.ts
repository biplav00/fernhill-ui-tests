import { type Page } from '@playwright/test';

export class HeaderComponent {
  constructor(private readonly page: Page) {}

  private get nav() {
    return this.page.getByRole('navigation', { name: 'Account' });
  }
  get loginLink() {
    return this.nav.getByRole('link', { name: 'Log in' });
  }
  get logoutButton() {
    return this.nav.getByRole('button', { name: 'Log out' });
  }

  userLink(name: string) {
    return this.nav.getByRole('link', { name, exact: true });
  }

  async logout() {
    await this.logoutButton.click();
  }
}
