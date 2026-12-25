import { type Page } from '@playwright/test';
import { createReview } from '@api/products.client';
import { categories, uniqueWord } from '@data/products';
import { expect, test } from '@fixtures';

/** The list grows with the text of each request for suggestions. */
function recordSuggestRequests(page: Page) {
  const asked: (string | null)[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname === '/api/products/suggest') asked.push(url.searchParams.get('q'));
  });
  return asked;
}

test.describe('Home', { tag: '@shop' }, () => {
  // One at a time: "New in" has only five places, and tests that make products in parallel could fill them.
  test.describe.configure({ mode: 'default' });

  test('TC-105 visitor can see the home page when logged out @smoke', async ({ page, homePage }) => {
    await homePage.goto('a');

    await expect(page).toHaveTitle('Home | Fernhill Hardware');
    await expect(homePage.heading).toHaveText('Tools and supplies for home and workshop');
    await expect(homePage.searchBox).toBeVisible();
    await expect(homePage.categoryLinks).toHaveText(categories);
    await expect(homePage.productCards).toHaveCount(5);
  });

  test('TC-106 visitor can search from the home page @smoke', async ({ page, homePage, shopPage, makeProduct }) => {
    const { name } = await makeProduct({ name: `Hammer ${uniqueWord()}` });
    await homePage.goto();

    await homePage.search(name);

    await expect(page).toHaveURL(`/shop?q=${encodeURIComponent(name)}`);
    await expect(shopPage.resultCount).toHaveText('1 product');
    await expect(shopPage.productCards).toContainText([name]);
  });

  test('TC-107 visitor can search with the Enter key @regression', async ({
    page,
    homePage,
    shopPage,
    makeProduct,
  }) => {
    const { name } = await makeProduct({ name: `Hammer ${uniqueWord()}` });
    await homePage.goto();
    await homePage.searchBox.fill(name);
    // With suggestions open and none picked, Enter must still search.
    await expect(homePage.suggestions).toHaveText([name]);

    await homePage.searchBox.press('Enter');

    await expect(page).toHaveURL(`/shop?q=${encodeURIComponent(name)}`);
    await expect(shopPage.resultCount).toHaveText('1 product');
    await expect(shopPage.productCards).toContainText([name]);
  });

  test('TC-108 visitor sees no results when nothing matches @regression', async ({ homePage, shopPage }) => {
    await homePage.goto();

    await homePage.search(uniqueWord());

    await expect(shopPage.resultCount).toHaveText('0 products');
    await expect(shopPage.productCards).toHaveCount(0);
  });

  test('TC-109 visitor can search with special characters', async ({ homePage, shopPage, makeProduct }) => {
    // The unique word is last, so text cut at a special character would find other hammers.
    const { name } = await makeProduct({ name: `Hammer & bolts 100% #8 ${uniqueWord()}` });
    await homePage.goto();
    await homePage.searchBox.fill(name);
    await expect(homePage.suggestions).toHaveText([name]);

    await homePage.search(name);

    await expect(shopPage.resultCount).toHaveText('1 product');
    await expect(shopPage.productCards).toContainText([name]);
  });

  test('TC-110 visitor sees all products when the search is empty', async ({ homePage, shopPage }) => {
    await homePage.goto();

    await homePage.searchButton.click();

    await expect(shopPage.heading).toBeVisible();
    // The shop starts with 1,002 products. Other tests can add some.
    await expect(shopPage.resultCount).toHaveText(/^\d{4,} products$/);
  });

  test('TC-112 visitor can open a product by clicking its suggestion @regression', async ({
    page,
    homePage,
    productPage,
    makeProduct,
  }) => {
    const word = uniqueWord();
    const product = await makeProduct({ name: `Hammer ${word}` });
    await homePage.goto();
    await homePage.searchBox.fill(word);
    await expect(homePage.suggestions).toHaveText([product.name]);

    await homePage.suggestions.click();

    await expect(page).toHaveURL(`/products/${product.id}`);
    await expect(productPage.heading).toHaveText(product.name);
  });

  test('TC-113 visitor can open a suggestion with the keyboard @regression', async ({
    page,
    homePage,
    productPage,
    makeProduct,
  }) => {
    const word = uniqueWord();
    const first = await makeProduct({ name: `${word} A` });
    const second = await makeProduct({ name: `${word} B` });
    await homePage.goto();
    await homePage.searchBox.fill(word);
    await expect(homePage.suggestions).toHaveText([first.name, second.name]);

    await homePage.searchBox.press('ArrowDown');
    await homePage.searchBox.press('ArrowDown');

    await expect(homePage.selectedSuggestion).toHaveText(second.name);
    // Down stops at the last suggestion, and Up goes back.
    await homePage.searchBox.press('ArrowDown');
    await expect(homePage.selectedSuggestion).toHaveText(second.name);
    await homePage.searchBox.press('ArrowUp');
    await expect(homePage.selectedSuggestion).toHaveText(first.name);
    await homePage.searchBox.press('ArrowDown');
    await expect(homePage.selectedSuggestion).toHaveText(second.name);
    await homePage.searchBox.press('Enter');
    await expect(page).toHaveURL(`/products/${second.id}`);
    await expect(productPage.heading).toHaveText(second.name);
  });

  test('TC-115 suggestions start at two characters', async ({ page, homePage }) => {
    const asked = recordSuggestRequests(page);
    await page.clock.install();
    await homePage.goto();

    await homePage.searchBox.pressSequentially('h');
    // Longer than the page waits for more typing, so a request for one character would be sent now.
    await page.clock.runFor(1000);
    await homePage.searchBox.pressSequentially('a');

    await expect(homePage.suggestions).not.toHaveCount(0);
    expect(asked).toEqual(['ha']);
    await homePage.searchBox.fill('h');
    await expect(homePage.suggestions).toHaveCount(0);
  });

  test('TC-116 suggestions show at most eight products', async ({ homePage }) => {
    await homePage.goto();

    await homePage.searchBox.fill('ham');

    await expect(homePage.suggestions).toHaveCount(8);
  });

  test('TC-117 suggestions match the latest text when an older answer arrives late @regression', async ({
    page,
    homePage,
    makeProduct,
  }) => {
    const older = await makeProduct({ name: uniqueWord() });
    const newer = await makeProduct({ name: uniqueWord() });
    const olderAnswer = `**/api/products/suggest?q=${older.name}`;
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(olderAnswer, async (route) => {
      await held;
      await route.continue();
    });
    await homePage.goto();
    const olderRequest = page.waitForRequest(olderAnswer);
    await homePage.searchBox.fill(older.name);
    await olderRequest;
    await homePage.searchBox.fill(newer.name);
    await expect(homePage.suggestions).toHaveText([newer.name]);

    const lateResponse = page.waitForResponse(olderAnswer);
    release();
    await (await lateResponse).finished();
    // Gives the page two frames to draw the late answer, if it wrongly uses it.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

    await expect(homePage.suggestions).toHaveText([newer.name]);
  });

  for (const category of categories) {
    test(`TC-120 visitor can open a category: ${category} @regression`, async ({ page, homePage, shopPage }) => {
      await homePage.goto();

      await homePage.categoryLink(category).click();

      await expect(page).toHaveURL(`/shop?category=${encodeURIComponent(category)}`);
      await expect(shopPage.category).toHaveValue(category);
    });
  }

  test('TC-121 "New in" shows the newest product first @regression', async ({ homePage, makeProduct }) => {
    const word = uniqueWord();
    // Named so that sorting by name would show neither product, or the older one first.
    const older = await makeProduct({ name: `Test ${word} A`, priceCents: 1234 });
    const newer = await makeProduct({ name: `Test ${word} B`, priceCents: 5678 });

    await homePage.goto();

    await expect(homePage.productCards).toHaveCount(5);
    await expect(homePage.productCards.filter({ hasText: word })).toHaveText([
      `${newer.name}$56.78No reviews yet`,
      `${older.name}$12.34No reviews yet`,
    ]);
  });

  test('TC-122 visitor can open a product from "New in" @regression', async ({
    page,
    homePage,
    productPage,
    makeProduct,
  }) => {
    const product = await makeProduct({ name: `Hammer ${uniqueWord()}` });
    await homePage.goto();

    await homePage.productLink(product.name).click();

    await expect(page).toHaveURL(`/products/${product.id}`);
    await expect(productPage.heading).toHaveText(product.name);
  });

  test('TC-123 "New in" marks a sold-out product', async ({ homePage, makeProduct }) => {
    const { name } = await makeProduct({ name: `Hammer ${uniqueWord()}`, stock: 0 });

    await homePage.goto();

    await expect(homePage.productCards.filter({ hasText: name })).toContainText('Out of stock');
  });

  test('TC-124 visitor can open the shop from "See all products"', async ({ page, homePage, shopPage }) => {
    await homePage.goto();

    await homePage.allProductsLink.click();

    await expect(page).toHaveURL('/shop');
    await expect(shopPage.heading).toBeVisible();
  });

  test('TC-125 visitor can retry when "New in" fails to load @regression', async ({ page, homePage }) => {
    await page.route('**/api/products?*', (route) => route.abort(), { times: 1 });
    await homePage.goto();
    await expect(homePage.error).toHaveText('The shop could not be reached. Check your connection and try again.');

    await homePage.retryButton.click();

    await expect(homePage.productCards).toHaveCount(5);
    await expect(homePage.error).toBeHidden();
  });

  test('TC-126 "New in" prices change with the currency', async ({ homePage, footer, makeProduct }) => {
    const { name } = await makeProduct({ name: `Hammer ${uniqueWord()}`, priceCents: 1000 });
    const card = homePage.productCards.filter({ hasText: name });
    await homePage.goto();
    await expect(card).toContainText('$10.00');

    await footer.currency.selectOption('EUR');

    await expect(card).toContainText('€9.00');
  });

  test('TC-127 visitor can open the shop from banner B @regression', async ({ page, homePage, shopPage }) => {
    await homePage.goto('b');
    await expect(homePage.heading).toHaveText('Everything for your workshop, delivered');

    await homePage.shopTheRangeLink.click();

    await expect(page).toHaveURL('/shop');
    await expect(shopPage.heading).toBeVisible();
  });

  test('TC-128 visitor keeps the same banner after a reload', async ({ page, homePage }) => {
    // A forgotten banner is picked again at random. This makes that pick always A, so it cannot pass by luck.
    await page.addInitScript(() => (Math.random = () => 0));
    await homePage.goto('b');
    await expect(homePage.heading).toHaveText('Everything for your workshop, delivered');

    await homePage.goto();

    await expect(homePage.heading).toHaveText('Everything for your workshop, delivered');
  });

  test('TC-130 suggestions close when the visitor leaves the search box', async ({ homePage }) => {
    await homePage.goto();
    await homePage.searchBox.fill('ham');
    await expect(homePage.suggestions).not.toHaveCount(0);

    await homePage.searchBox.press('Tab');

    await expect(homePage.suggestions).toHaveCount(0);
  });

  test('TC-131 "New in" shows the rating of a product with a review', async ({
    request,
    homePage,
    makeProduct,
    user,
  }) => {
    const { id, name } = await makeProduct({ name: `Hammer ${uniqueWord()}` });
    await createReview(request, id, { rating: 4, body: 'Made by a test.' }, user.token);

    await homePage.goto();

    await expect(homePage.productCards.filter({ hasText: name })).toContainText('4 out of 5 (1)');
  });

  test('TC-132 fast typing sends one request for suggestions', async ({ page, homePage }) => {
    const asked = recordSuggestRequests(page);
    await page.clock.install();
    await homePage.goto();
    // Stops the page's clock, so the time between letters is exact, however slow the computer is.
    await page.clock.pauseAt(Date.now() + 60_000);

    await homePage.typeWithPausedClock('hammer', 50);
    await page.clock.runFor(1000);

    await expect(homePage.suggestions).not.toHaveCount(0);
    expect(asked).toEqual(['hammer']);
  });
});
