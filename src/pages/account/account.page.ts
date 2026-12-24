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
  private get twoFactor() {
    return this.main.getByRole('region', { name: 'Two-factor login' });
  }
  get twoFactorStatus() {
    return this.twoFactor.getByRole('paragraph');
  }
  get twoFactorSecret() {
    return this.twoFactor.getByTestId('totp-secret');
  }
  get twoFactorCode() {
    return this.twoFactor.getByLabel('Two-factor code');
  }
  get twoFactorError() {
    return this.twoFactor.getByRole('alert');
  }
  get setUpButton() {
    return this.twoFactor.getByRole('button', { name: 'Set up' });
  }
  get turnOnButton() {
    return this.twoFactor.getByRole('button', { name: 'Turn on' });
  }
  get turnOffButton() {
    return this.twoFactor.getByRole('button', { name: 'Turn off' });
  }

  async goto() {
    await this.page.goto('/account');
  }

  async turnOnTwoFactor(code: string) {
    await this.twoFactorCode.fill(code);
    await this.turnOnButton.click();
  }

  async turnOffTwoFactor(code: string) {
    await this.twoFactorCode.fill(code);
    await this.turnOffButton.click();
  }

  /** Waits for each answer: the error text is the same every time, so it cannot show that an attempt finished. */
  async turnOnTwoFactorRepeatedly(code: string, times: number) {
    for (let i = 0; i < times; i++) {
      const answer = this.page.waitForResponse('**/api/auth/2fa/enable');
      await this.turnOnTwoFactor(code);
      await answer;
    }
  }

  async turnOffTwoFactorRepeatedly(code: string, times: number) {
    for (let i = 0; i < times; i++) {
      const answer = this.page.waitForResponse('**/api/auth/2fa/disable');
      await this.turnOffTwoFactor(code);
      await answer;
    }
  }
}
