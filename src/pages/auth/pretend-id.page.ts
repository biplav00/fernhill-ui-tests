import { type Page } from '@playwright/test';

type Identity = { name: string; email: string };

/** The sign-in provider's own page, outside the shop. */
export class PretendIdPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get heading() {
    return this.main.getByRole('heading', { name: 'Pretend ID' });
  }
  get email() {
    return this.main.getByRole('textbox', { name: 'Email' });
  }
  get name() {
    return this.main.getByRole('textbox', { name: 'Name' });
  }
  get verified() {
    return this.main.getByRole('checkbox', { name: 'Email address is verified' });
  }
  get continueButton() {
    return this.main.getByRole('button', { name: 'Continue' });
  }
  get cancelButton() {
    return this.main.getByRole('button', { name: 'Cancel' });
  }

  async signIn({ name, email }: Identity, options: { verified: boolean } = { verified: true }) {
    await this.email.fill(email);
    await this.name.fill(name);
    await this.verified.setChecked(options.verified);
    await this.continueButton.click();
  }

  /** Opens the shop's return address, as the provider does at the end of a sign-in. */
  async returnToShop(link: string) {
    await this.page.goto(link);
  }
}
