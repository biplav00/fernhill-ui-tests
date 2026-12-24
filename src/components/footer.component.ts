import { type Page } from '@playwright/test';

export class FooterComponent {
  constructor(private readonly page: Page) {}

  private get nav() {
    return this.page.getByRole('navigation', { name: 'Footer' });
  }
  get helpLink() {
    return this.nav.getByRole('link', { name: 'Help' });
  }
}
