import { type Page } from '@playwright/test';

export class ForgotPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get heading() {
    return this.main.getByRole('heading', { name: 'Reset your password' });
  }
  get email() {
    return this.main.getByLabel('Email');
  }
  get submit() {
    return this.main.getByRole('button', { name: 'Email me a link' });
  }
  get error() {
    return this.main.getByRole('alert');
  }
  get checkEmailHeading() {
    return this.main.getByRole('heading', { name: 'Check your email' });
  }
  get checkEmailText() {
    return this.main.getByRole('paragraph');
  }

  async goto() {
    await this.page.goto('/forgot');
  }

  async requestLink(email: string) {
    await this.email.fill(email);
    await this.submit.click();
  }
}
