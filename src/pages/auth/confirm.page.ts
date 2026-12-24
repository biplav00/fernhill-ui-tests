import { type Page } from '@playwright/test';

export class ConfirmPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get confirmedHeading() {
    return this.main.getByRole('heading', { name: 'Email confirmed' });
  }
  get notConfirmedHeading() {
    return this.main.getByRole('heading', { name: 'Email not confirmed' });
  }
  get loginLink() {
    return this.main.getByRole('link', { name: 'Log in' });
  }
  get error() {
    return this.main.getByRole('alert');
  }

  /** Takes the whole link, so a wrong address in the email fails the test. */
  async goto(link: string) {
    await this.page.goto(link);
  }
}
