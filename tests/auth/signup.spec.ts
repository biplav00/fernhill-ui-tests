import { requestToken, signUp } from '@api/auth.client';
import { confirmationLink } from '@api/mail.client';
import { loginMessages, signupMessages } from '@data/messages';
import { newAccount } from '@data/users';
import { expect, test } from '@fixtures';

const SEVEN_CHARACTERS = 'Pass-12';
const EIGHT_CHARACTERS = 'Pass-123';

test.describe('Sign-up', { tag: '@auth' }, () => {
  test('TC-034 user can sign up, confirm their email and log in @smoke', async ({
    page,
    request,
    signupPage,
    confirmPage,
    loginPage,
    header,
  }) => {
    const account = newAccount();
    await signupPage.goto();

    await signupPage.signUp(account);
    await expect(signupPage.checkEmailHeading).toBeVisible();
    await expect(signupPage.checkEmailText).toContainText(account.email);
    await confirmPage.goto(await confirmationLink(request, account.email));
    await expect(confirmPage.confirmedHeading).toBeVisible();
    await confirmPage.loginLink.click();
    await loginPage.login(account.email, account.password);

    await expect(page).toHaveURL('/');
    await expect(header.userLink(account.name)).toBeVisible();
  });

  test('TC-035 user can open sign-up from the login page', async ({ page, loginPage, signupPage }) => {
    await loginPage.goto();

    await loginPage.signupLink.click();

    await expect(page).toHaveURL('/signup');
    await expect(signupPage.heading).toBeVisible();
  });

  test('TC-036 user cannot log in when they signed up but did not confirm @regression', async ({
    signupPage,
    loginPage,
    header,
  }) => {
    const account = newAccount();
    await signupPage.goto();
    await signupPage.signUp(account);
    await expect(signupPage.checkEmailHeading).toBeVisible();
    await loginPage.goto();

    await loginPage.login(account.email, account.password);

    await expect(loginPage.error).toHaveText(loginMessages.emailNotConfirmed);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-037 sign-up rejects an email that has an account @regression', async ({ signupPage, user }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), email: user.email });

    await expect(signupPage.error).toHaveText(signupMessages.emailTaken);
    await expect(signupPage.heading).toBeVisible();
  });

  test('TC-038 sign-up treats capital letters in a used email as the same email', async ({ signupPage, user }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), email: user.email.toUpperCase() });

    await expect(signupPage.error).toHaveText(signupMessages.emailTaken);
    await expect(signupPage.heading).toBeVisible();
  });

  // The browser moves focus to the field that blocked the submit.
  test('TC-039 sign-up requires a name @regression', async ({ signupPage }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), name: '' });

    await expect(signupPage.name).toBeFocused();
    await expect(signupPage.name).toHaveJSProperty('validity.valueMissing', true);
  });

  test('TC-040 sign-up requires an email @regression', async ({ signupPage }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), email: '' });

    await expect(signupPage.email).toBeFocused();
    await expect(signupPage.email).toHaveJSProperty('validity.valueMissing', true);
  });

  test('TC-041 sign-up requires a password @regression', async ({ signupPage }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), password: '' });

    await expect(signupPage.password).toBeFocused();
    await expect(signupPage.password).toHaveJSProperty('validity.valueMissing', true);
  });

  test('TC-042 sign-up rejects a malformed email', async ({ signupPage }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), email: 'not-an-email' });

    await expect(signupPage.email).toBeFocused();
    await expect(signupPage.email).toHaveJSProperty('validity.typeMismatch', true);
  });

  test('TC-043 sign-up rejects a 7-character password @regression', async ({ signupPage }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), password: SEVEN_CHARACTERS });

    await expect(signupPage.password).toBeFocused();
    await expect(signupPage.password).toHaveJSProperty('validity.tooShort', true);
  });

  test('TC-044 sign-up accepts an 8-character password @regression', async ({ signupPage }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), password: EIGHT_CHARACTERS });

    await expect(signupPage.checkEmailHeading).toBeVisible();
  });

  test('TC-045 a confirmation link cannot be used twice @regression', async ({ request, confirmPage }) => {
    const account = newAccount();
    await expect(await signUp(request, account)).toBeOK();
    const link = await confirmationLink(request, account.email);
    await confirmPage.goto(link);
    await expect(confirmPage.confirmedHeading).toBeVisible();

    await confirmPage.goto(link);

    await expect(confirmPage.notConfirmedHeading).toBeVisible();
    await expect(confirmPage.error).toHaveText(signupMessages.invalidLink);
  });

  test('TC-046 confirmation rejects a made-up link @regression', async ({ confirmPage }) => {
    await confirmPage.goto('/confirm?token=made-up');

    await expect(confirmPage.notConfirmedHeading).toBeVisible();
    await expect(confirmPage.error).toHaveText(signupMessages.invalidLink);
  });

  test('TC-047 sign-up shows an error when the server fails and can be tried again', async ({ page, signupPage }) => {
    await page.route('**/api/auth/signup', (route) => route.fulfill({ status: 500 }), { times: 1 });
    await signupPage.goto();

    await signupPage.signUp(newAccount());

    await expect(signupPage.error).toBeVisible();
    await signupPage.submit.click();
    await expect(signupPage.checkEmailHeading).toBeVisible();
  });

  test('TC-050 sign-up API rejects a 7-character password @regression', async ({ request }) => {
    const account = newAccount();

    const refused = await signUp(request, { ...account, password: SEVEN_CHARACTERS });

    expect(refused.status()).toBe(400);
    // The email is still free, so the refused request made no account.
    await expect(await signUp(request, account)).toBeOK();
  });

  test('TC-051 sign-up cannot replace the password of an unconfirmed account @regression', async ({
    request,
    confirmPage,
    loginPage,
    header,
  }) => {
    const account = newAccount();
    await expect(await signUp(request, account)).toBeOK();
    const link = await confirmationLink(request, account.email);

    const second = await signUp(request, { ...account, password: 'Other-password-1' });

    expect(second.status()).toBe(409);
    await confirmPage.goto(link);
    await expect(confirmPage.confirmedHeading).toBeVisible();
    await confirmPage.loginLink.click();
    await loginPage.login(account.email, account.password);
    await expect(header.userLink(account.name)).toBeVisible();
  });

  test('TC-052 confirming one account does not confirm another @regression', async ({
    request,
    confirmPage,
    loginPage,
    header,
  }) => {
    const account = newAccount();
    const other = newAccount();
    await expect(await signUp(request, account)).toBeOK();
    await expect(await signUp(request, other)).toBeOK();

    await confirmPage.goto(await confirmationLink(request, account.email));
    await expect(confirmPage.confirmedHeading).toBeVisible();

    await confirmPage.loginLink.click();
    await loginPage.login(other.email, other.password);
    await expect(loginPage.error).toHaveText(loginMessages.emailNotConfirmed);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-053 sign-up API rejects a malformed email', async ({ request }) => {
    const refused = await signUp(request, { ...newAccount(), email: 'not-an-email' });

    expect(refused.status()).toBe(400);
  });

  test('TC-054 sign-up API rejects an empty name', async ({ request }) => {
    const refused = await signUp(request, { ...newAccount(), name: '' });

    expect(refused.status()).toBe(400);
  });

  test('TC-055 sign-up accepts a 100-character name and a 64-character password', async ({ signupPage }) => {
    await signupPage.goto();

    await signupPage.signUp({ ...newAccount(), name: 'n'.repeat(100), password: 'p'.repeat(64) });

    await expect(signupPage.checkEmailHeading).toBeVisible();
  });

  test('TC-056 unconfirmed user cannot get an API token @regression', async ({ request }) => {
    const account = newAccount();
    await expect(await signUp(request, account)).toBeOK();

    const refused = await requestToken(request, account);

    expect(refused.status()).toBe(403);
  });
});
