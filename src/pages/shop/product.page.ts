import { type Page } from '@playwright/test';

export class ProductPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole('main').getByRole('heading', { level: 1 });
  }
}
