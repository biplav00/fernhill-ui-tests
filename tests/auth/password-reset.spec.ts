import { createResetLink, getMe, requestToken, resetPassword, signUp } from '@api/auth.client';
import { confirmationLink, resetLink } from '@api/mail.client';
import { loginMessages, resetMessages } from '@data/messages';
import { newAccount, unregisteredEmail } from '@data/users';
import { expect, test } from '@fixtures';

const NEW_PASSWORD = 'Changed-password-1';
const SEVEN_CHARACTERS = 'Pass-12';
const EIGHT_CHARACTERS = 'Pass-123';

test.describe('Password reset', { tag: '@auth' }, () => {
  test('TC-058 user can reset their password and log in with the new one @smoke', async ({
    page,
    request,
    forgotPage,
    resetPage,
    loginPage,
    header,
    user,
  }) => {
    await forgotPage.goto();

    await forgotPage.requestLink(user.email);
    await expect(forgotPage.checkEmailHeading).toBeVisible();
    await resetPage.goto(await resetLink(request, user.email));
    await resetPage.savePassword(NEW_PASSWORD);
    await expect(resetPage.changedHeading).toBeVisible();
    await resetPage.loginLink.click();
    await loginPage.login(user.email, NEW_PASSWORD);

    await expect(page).toHaveURL('/');
    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-059 old password stops working after a reset @regression', async ({ request, loginPage, header, user }) => {
    const link = await createResetLink(request, user.email);
    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();
    await loginPage.goto();

    await loginPage.login(user.email, user.password);

    await expect(loginPage.error).toHaveText(loginMessages.invalidCredentials);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-060 user can open password reset from the login page', async ({ page, loginPage, forgotPage }) => {
    await loginPage.goto();

    await loginPage.forgotLink.click();

    await expect(page).toHaveURL('/forgot');
    await expect(forgotPage.heading).toBeVisible();
  });

  test('TC-061 reset does not reveal that an email is unregistered @regression', async ({ forgotPage }) => {
    await forgotPage.goto();

    await forgotPage.requestLink(unregisteredEmail());

    await expect(forgotPage.checkEmailHeading).toBeVisible();
    await expect(forgotPage.checkEmailText).toContainText(resetMessages.linkSent);
  });

  // The browser moves focus to the field that blocked the submit.
  test('TC-062 reset requires an email', async ({ forgotPage }) => {
    await forgotPage.goto();

    await forgotPage.requestLink('');

    await expect(forgotPage.email).toBeFocused();
    await expect(forgotPage.email).toHaveJSProperty('validity.valueMissing', true);
  });

  test('TC-063 reset rejects a malformed email', async ({ forgotPage }) => {
    await forgotPage.goto();

    await forgotPage.requestLink('not-an-email');

    await expect(forgotPage.email).toBeFocused();
    await expect(forgotPage.email).toHaveJSProperty('validity.typeMismatch', true);
  });

  test('TC-064 reset rejects a 7-character password @regression', async ({ request, resetPage, user }) => {
    await resetPage.goto(await createResetLink(request, user.email));

    await resetPage.savePassword(SEVEN_CHARACTERS);

    await expect(resetPage.password).toBeFocused();
    await expect(resetPage.password).toHaveJSProperty('validity.tooShort', true);
  });

  test('TC-065 reset accepts an 8-character password', async ({ request, resetPage, user }) => {
    await resetPage.goto(await createResetLink(request, user.email));

    await resetPage.savePassword(EIGHT_CHARACTERS);

    await expect(resetPage.changedHeading).toBeVisible();
  });

  test('TC-066 a reset link cannot be used twice @regression', async ({ request, resetPage, user }) => {
    const link = await createResetLink(request, user.email);
    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();
    await resetPage.goto(link);

    await resetPage.savePassword('Second-password-1');

    await expect(resetPage.error).toHaveText(resetMessages.invalidLink);
    await expect(await requestToken(request, { email: user.email, password: NEW_PASSWORD })).toBeOK();
  });

  test('TC-067 reset rejects a made-up link @regression', async ({ resetPage }) => {
    await resetPage.goto('/reset?token=made-up');

    await resetPage.savePassword(NEW_PASSWORD);

    await expect(resetPage.error).toHaveText(resetMessages.invalidLink);
  });

  // The request fixture keeps its own cookies, so it acts as a second browser.
  test('TC-068 reset logs the user out in other browsers @regression', async ({
    page,
    request,
    loginPage,
    accountPage,
    header,
    user,
  }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await expect(accountPage.heading).toBeVisible();

    const link = await createResetLink(request, user.email);
    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();
    await page.reload();

    await expect(accountPage.loginRequired).toBeVisible();
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-069 older reset links stop working after a reset @regression', async ({ request, resetPage, user }) => {
    const olderLink = await createResetLink(request, user.email);
    const newerLink = await createResetLink(request, user.email, olderLink);
    await expect(await resetPassword(request, newerLink, NEW_PASSWORD)).toBeOK();
    await resetPage.goto(olderLink);

    await resetPage.savePassword('Second-password-1');

    await expect(resetPage.error).toHaveText(resetMessages.invalidLink);
    await expect(await requestToken(request, { email: user.email, password: NEW_PASSWORD })).toBeOK();
  });

  test('TC-070 reset ends API tokens @regression', async ({ request, user }) => {
    const { token } = await (await requestToken(request, user)).json();
    await expect(await getMe(request, token)).toBeOK();
    const link = await createResetLink(request, user.email);

    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();

    expect((await getMe(request, token)).status()).toBe(401);
  });

  test('TC-071 a confirmation link cannot reset a password @regression', async ({ request }) => {
    const account = newAccount();
    await expect(await signUp(request, account)).toBeOK();
    const link = await confirmationLink(request, account.email);

    const refused = await resetPassword(request, link, NEW_PASSWORD);

    expect(refused.status()).toBe(400);
  });

  test('TC-072 unconfirmed user can log in after a reset', async ({ request, loginPage, header, unconfirmedUser }) => {
    const link = await createResetLink(request, unconfirmedUser.email);
    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();
    await loginPage.goto();

    await loginPage.login(unconfirmedUser.email, NEW_PASSWORD);

    await expect(header.userLink(unconfirmedUser.name)).toBeVisible();
  });

  test('TC-073 reset request can be tried again after a server error', async ({ page, forgotPage, user }) => {
    await page.route('**/api/auth/forgot', (route) => route.fulfill({ status: 500 }), { times: 1 });
    await forgotPage.goto();

    await forgotPage.requestLink(user.email);

    await expect(forgotPage.error).toBeVisible();
    await forgotPage.submit.click();
    await expect(forgotPage.checkEmailHeading).toBeVisible();
  });

  test('TC-074 reset API rejects a 7-character password @regression', async ({ request, user }) => {
    const link = await createResetLink(request, user.email);

    const refused = await resetPassword(request, link, SEVEN_CHARACTERS);

    expect(refused.status()).toBe(400);
    await expect(await requestToken(request, user)).toBeOK();
  });

  test('TC-076 login still asks for a two-factor code after a reset @regression', async ({
    request,
    loginPage,
    header,
    twoFactorUser,
  }) => {
    const link = await createResetLink(request, twoFactorUser.email);
    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();
    await loginPage.goto();

    await loginPage.login(twoFactorUser.email, NEW_PASSWORD);

    await expect(loginPage.code).toBeVisible();
    await expect(loginPage.error).toHaveText(loginMessages.codeRequired);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-097 reset links are too long to guess @regression', async ({ request, user }) => {
    const link = await createResetLink(request, user.email);

    expect(new URL(link).searchParams.get('token')).toMatch(/^\S{32,}$/);
  });

  test('TC-098 reset ignores capital letters in the email', async ({ request, forgotPage, user }) => {
    await forgotPage.goto();

    await forgotPage.requestLink(user.email.toUpperCase());

    await expect(forgotPage.checkEmailHeading).toBeVisible();
    const link = await resetLink(request, user.email);
    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();
  });

  test('TC-099 a reset does not affect other users @regression', async ({
    page,
    request,
    loginPage,
    accountPage,
    user,
    unconfirmedUser,
  }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await expect(accountPage.heading).toBeVisible();
    const link = await createResetLink(request, user.email);

    const otherLink = await createResetLink(request, unconfirmedUser.email);
    await expect(await resetPassword(request, otherLink, NEW_PASSWORD)).toBeOK();

    await page.reload();
    await expect(accountPage.heading).toBeVisible();
    await expect(await resetPassword(request, link, NEW_PASSWORD)).toBeOK();
  });
});
