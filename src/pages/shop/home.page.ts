import { type Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  private get categories() {
    return this.main.getByRole('region', { name: 'Categories' });
  }
  private get newIn() {
    return this.main.getByRole('region', { name: 'New in' });
  }
  get heading() {
    return this.main.getByRole('heading', { level: 1 });
  }
  get shopTheRangeLink() {
    return this.main.getByRole('link', { name: 'Shop the range' });
  }
  get searchBox() {
    return this.main.getByLabel('Search products');
  }
  get searchButton() {
    return this.main.getByRole('button', { name: 'Search' });
  }
  /** Only the suggestions on screen: a closed list has no role. */
  get suggestions() {
    return this.main.getByRole('option');
  }
  get selectedSuggestion() {
    return this.main.getByRole('option', { selected: true });
  }
  get categoryLinks() {
    return this.categories.getByRole('link');
  }
  get productCards() {
    return this.newIn.getByTestId('product-card');
  }
  get allProductsLink() {
    return this.newIn.getByRole('link', { name: 'See all products' });
  }
  get error() {
    return this.newIn.getByRole('alert');
  }
  get retryButton() {
    return this.newIn.getByRole('button', { name: 'Try again' });
  }

  categoryLink(name: string) {
    return this.categories.getByRole('link', { name, exact: true });
  }
  productLink(name: string) {
    return this.newIn.getByRole('link', { name, exact: true });
  }

  /** Each visitor gets banner a or b at random, unless it is pinned here. */
  async goto(banner?: 'a' | 'b') {
    await this.page.goto(banner ? `/?exp=home_hero:${banner}` : '/');
  }

  /** Moves the page's paused clock forward after each letter. */
  async typeWithPausedClock(text: string, msPerLetter: number) {
    for (const letter of text) {
      await this.searchBox.press(letter);
      await this.page.clock.runFor(msPerLetter);
    }
  }

  async search(text: string) {
    await this.searchBox.fill(text);
    await this.searchButton.click();
  }
}
