import { type Page } from '@playwright/test';

export class ShopPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get heading() {
    return this.main.getByRole('heading', { name: 'Shop', exact: true });
  }
  get category() {
    return this.main.getByLabel('Category');
  }
  get resultCount() {
    return this.main.getByTestId('result-count');
  }
  get productCards() {
    return this.main.getByTestId('product-card');
  }
}
