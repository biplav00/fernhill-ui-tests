import { helpQuestions } from '@data/help';
import { expect, test } from '@fixtures';

const [first] = helpQuestions;

test.describe('Help', { tag: '@shop' }, () => {
  test('TC-024 user can open Help from the main menu when logged out @regression', async ({
    page,
    header,
    helpPage,
  }) => {
    await page.goto('/');

    await header.helpLink.click();

    await expect(page).toHaveURL('/help');
    await expect(page).toHaveTitle('Help | Fernhill Hardware');
    await expect(helpPage.heading).toBeVisible();
  });

  test('TC-025 help lists every question with its answer closed @regression', async ({ helpPage }) => {
    await helpPage.goto();

    await expect(helpPage.questions).toHaveText(helpQuestions.map(({ question, answer }) => question + answer));
    await expect(helpPage.openAnswers).toHaveCount(0);
  });

  for (const { question, answer } of helpQuestions) {
    test(`TC-026 user can read an answer when they click its question: ${question} @regression`, async ({
      helpPage,
    }) => {
      await helpPage.goto();

      await helpPage.toggle(question);

      await expect(helpPage.openAnswers).toHaveText([answer]);
    });
  }

  test('TC-027 user can close an answer when it is open', async ({ helpPage }) => {
    await helpPage.goto();
    await helpPage.toggle(first.question);
    await expect(helpPage.openAnswers).toHaveText([first.answer]);

    await helpPage.toggle(first.question);

    await expect(helpPage.openAnswers).toHaveCount(0);
  });

  test('TC-028 user can open and close an answer with the keyboard', async ({ page, helpPage }) => {
    await helpPage.goto();
    await helpPage.focusFirstQuestion();

    await page.keyboard.press('Enter');

    await expect(helpPage.openAnswers).toHaveText([first.answer]);
    await page.keyboard.press('Enter');
    await expect(helpPage.openAnswers).toHaveCount(0);
  });

  test('TC-029 user can open Help from the footer', async ({ page, footer, helpPage }) => {
    await page.goto('/');

    await footer.helpLink.click();

    await expect(page).toHaveURL('/help');
    await expect(helpPage.heading).toBeVisible();
  });

  test('TC-031 user can open Help from the main menu and footer when logged in @regression', async ({
    page,
    loginPage,
    header,
    footer,
    helpPage,
    user,
  }) => {
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(header.userLink(user.name)).toBeVisible();

    await header.helpLink.click();

    await expect(page).toHaveURL('/help');
    await expect(helpPage.heading).toBeVisible();
    await page.goto('/');
    await expect(header.userLink(user.name)).toBeVisible();
    await footer.helpLink.click();
    await expect(page).toHaveURL('/help');
    await expect(helpPage.heading).toBeVisible();
  });

  // A nested address, so a relative link would lead to /admin/help.
  test('TC-032 user can open Help from the main menu and footer when on a nested page', async ({
    page,
    header,
    footer,
    helpPage,
  }) => {
    await page.goto('/admin/orders');

    await header.helpLink.click();

    await expect(page).toHaveURL('/help');
    await expect(helpPage.heading).toBeVisible();
    await page.goto('/admin/orders');
    await footer.helpLink.click();
    await expect(page).toHaveURL('/help');
    await expect(helpPage.heading).toBeVisible();
  });
});
