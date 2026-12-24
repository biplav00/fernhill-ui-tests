import { type Page } from '@playwright/test';

export class ResetPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get password() {
    return this.main.getByLabel('New password');
  }
  get submit() {
    return this.main.getByRole('button', { name: 'Save password' });
  }
  get error() {
    return this.main.getByRole('alert');
  }
  get changedHeading() {
    return this.main.getByRole('heading', { name: 'Password changed' });
  }
  get loginLink() {
    return this.main.getByRole('link', { name: 'Log in' });
  }

  /** Takes the whole link, so a wrong address in the email fails the test. */
  async goto(link: string) {
    await this.page.goto(link);
  }

  async savePassword(password: string) {
    await this.password.fill(password);
    await this.submit.click();
  }
}
