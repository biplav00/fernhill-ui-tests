import { type Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get email() {
    return this.main.getByLabel('Email');
  }
  get password() {
    return this.main.getByLabel('Password');
  }
  get code() {
    return this.main.getByLabel('Two-factor code');
  }
  get submit() {
    return this.main.getByRole('button', { name: 'Log in' });
  }
  get pretendIdLink() {
    return this.main.getByRole('link', { name: 'Continue with Pretend ID' });
  }
  get forgotLink() {
    return this.main.getByRole('link', { name: 'Forgot your password?' });
  }
  get signupLink() {
    return this.main.getByRole('link', { name: 'Sign up' });
  }
  get error() {
    return this.main.getByRole('alert');
  }

  async goto(next?: string) {
    await this.page.goto(next ? `/login?next=${encodeURIComponent(next)}` : '/login');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  async enterCode(code: string) {
    await this.code.fill(code);
    await this.submit.click();
  }

  /** Waits for each answer: the error text is the same every time, so it cannot show that an attempt finished. */
  async loginRepeatedly(email: string, password: string, times: number) {
    for (let i = 0; i < times; i++) {
      const answer = this.page.waitForResponse('**/api/auth/login');
      await this.login(email, password);
      await answer;
    }
  }
}
