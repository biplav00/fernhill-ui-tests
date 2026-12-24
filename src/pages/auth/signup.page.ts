import { type Page } from '@playwright/test';
import { type NewAccount } from '@data/users';

export class SignupPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get heading() {
    return this.main.getByRole('heading', { name: 'Sign up' });
  }
  get name() {
    return this.main.getByLabel('Name');
  }
  get email() {
    return this.main.getByLabel('Email');
  }
  get password() {
    return this.main.getByLabel('Password');
  }
  get submit() {
    return this.main.getByRole('button', { name: 'Create account' });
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
    await this.page.goto('/signup');
  }

  async signUp({ name, email, password }: NewAccount) {
    await this.name.fill(name);
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
