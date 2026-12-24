import { requestToken } from '@api/auth.client';
import { loginMessages } from '@data/messages';
import { unregisteredEmail } from '@data/users';
import { expect, test } from '@fixtures';
import { totp, wrongTotp } from '@utils/totp';

const WRONG_PASSWORD = 'Wrong-password-1';

test.describe('Login', { tag: '@auth' }, () => {
  test('TC-001 user can log in with valid credentials @smoke', async ({ page, loginPage, header, user }) => {
    await loginPage.goto();

    await loginPage.login(user.email, user.password);

    await expect(page).toHaveURL('/');
    await expect(header.userLink(user.name)).toBeVisible();
    await expect(header.logoutButton).toBeVisible();
  });

  test('TC-002 login rejects a wrong password @smoke', async ({ loginPage, header, user }) => {
    await loginPage.goto();

    await loginPage.login(user.email, WRONG_PASSWORD);

    await expect(loginPage.error).toHaveText(loginMessages.invalidCredentials);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-003 login does not reveal that an email is unregistered @regression', async ({ loginPage, header }) => {
    await loginPage.goto();

    await loginPage.login(unregisteredEmail(), WRONG_PASSWORD);

    await expect(loginPage.error).toHaveText(loginMessages.invalidCredentials);
    await expect(header.loginLink).toBeVisible();
  });

  // The browser moves focus to the field that blocked the submit.
  test('TC-004 login requires an email @regression', async ({ loginPage, header, user }) => {
    await loginPage.goto();

    await loginPage.login('', user.password);

    await expect(loginPage.email).toBeFocused();
    await expect(loginPage.email).toHaveJSProperty('validity.valueMissing', true);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-005 login requires a password @regression', async ({ loginPage, header, user }) => {
    await loginPage.goto();

    await loginPage.login(user.email, '');

    await expect(loginPage.password).toBeFocused();
    await expect(loginPage.password).toHaveJSProperty('validity.valueMissing', true);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-006 login rejects a malformed email', async ({ loginPage, header, user }) => {
    await loginPage.goto();

    await loginPage.login('not-an-email', user.password);

    await expect(loginPage.email).toBeFocused();
    await expect(loginPage.email).toHaveJSProperty('validity.typeMismatch', true);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-007 user cannot log in before confirming their email @regression', async ({
    loginPage,
    header,
    unconfirmedUser,
  }) => {
    await loginPage.goto();

    await loginPage.login(unconfirmedUser.email, unconfirmedUser.password);

    await expect(loginPage.error).toHaveText(loginMessages.emailNotConfirmed);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-008 login asks for a code when two-factor is on @regression', async ({
    loginPage,
    header,
    twoFactorUser,
  }) => {
    await loginPage.goto();

    await loginPage.login(twoFactorUser.email, twoFactorUser.password);

    await expect(loginPage.code).toBeVisible();
    await expect(loginPage.error).toHaveText(loginMessages.codeRequired);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-009 user can log in with a valid two-factor code @regression', async ({
    page,
    loginPage,
    header,
    twoFactorUser,
  }) => {
    await loginPage.goto();
    await loginPage.login(twoFactorUser.email, twoFactorUser.password);

    await loginPage.enterCode(totp(twoFactorUser.totpSecret));

    await expect(page).toHaveURL('/');
    await expect(header.userLink(twoFactorUser.name)).toBeVisible();
  });

  test('TC-010 login rejects a wrong two-factor code @regression', async ({ loginPage, header, twoFactorUser }) => {
    await loginPage.goto();
    await loginPage.login(twoFactorUser.email, twoFactorUser.password);

    await loginPage.enterCode(wrongTotp(twoFactorUser.totpSecret));

    await expect(loginPage.error).toHaveText(loginMessages.invalidCode);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-011 login is blocked after 5 failed attempts @regression', async ({ loginPage, header, user }) => {
    await loginPage.goto();
    await loginPage.loginRepeatedly(user.email, WRONG_PASSWORD, 5);

    await loginPage.login(user.email, user.password);

    await expect(loginPage.error).toHaveText(loginMessages.tooManyAttempts);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-012 user can still log in after 4 failed attempts', async ({ page, loginPage, header, user }) => {
    await loginPage.goto();
    await loginPage.loginRepeatedly(user.email, WRONG_PASSWORD, 4);

    await loginPage.login(user.email, user.password);

    await expect(page).toHaveURL('/');
    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-013 user returns to the page they wanted after login @regression', async ({
    page,
    loginPage,
    accountPage,
    user,
  }) => {
    await accountPage.goto();
    await accountPage.loginLink.click();

    await loginPage.login(user.email, user.password);

    await expect(page).toHaveURL('/account');
    await expect(accountPage.heading).toBeVisible();
  });

  test('TC-014 login does not redirect to another website @regression', async ({ page, loginPage, header, user }) => {
    await loginPage.goto('https://example.com');

    await loginPage.login(user.email, user.password);

    await expect(page).toHaveURL('/');
    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-015 user stays logged in after a reload @regression', async ({ page, loginPage, header, user }) => {
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(header.userLink(user.name)).toBeVisible();

    await page.reload();

    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-016 user can log out @regression', async ({ loginPage, accountPage, header, user }) => {
    await loginPage.goto();
    await loginPage.login(user.email, user.password);

    await header.logout();

    await expect(header.loginLink).toBeVisible();
    await accountPage.goto();
    await expect(accountPage.loginRequired).toBeVisible();
    await expect(accountPage.heading).toBeHidden();
  });

  test('TC-017 login ignores capital letters in the email', async ({ page, loginPage, header, user }) => {
    await loginPage.goto();

    await loginPage.login(user.email.toUpperCase(), user.password);

    await expect(page).toHaveURL('/');
    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-018 user can submit login with the Enter key', async ({ page, loginPage, header, user }) => {
    await loginPage.goto();
    await loginPage.email.fill(user.email);
    await loginPage.password.fill(user.password);

    await loginPage.password.press('Enter');

    await expect(page).toHaveURL('/');
    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-019 login shows an error when the server fails and can be tried again', async ({
    page,
    loginPage,
    header,
    user,
  }) => {
    await page.route('**/api/auth/login', (route) => route.fulfill({ status: 500 }), { times: 1 });
    await loginPage.goto();

    await loginPage.login(user.email, user.password);

    await expect(loginPage.error).toBeVisible();
    await expect(header.loginLink).toBeVisible();
    await loginPage.submit.click();
    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-022 API token login requires the two-factor code @regression', async ({ request, twoFactorUser }) => {
    const refused = await requestToken(request, twoFactorUser);

    expect(refused.status()).toBe(401);
  });

  test('TC-103 login is blocked after 5 wrong two-factor codes @regression', async ({ request, twoFactorUser }) => {
    const wrong = { ...twoFactorUser, code: wrongTotp(twoFactorUser.totpSecret) };
    for (let i = 0; i < 5; i++) expect((await requestToken(request, wrong)).status()).toBe(401);

    const blocked = await requestToken(request, { ...twoFactorUser, code: totp(twoFactorUser.totpSecret) });

    expect(blocked.status()).toBe(429);
  });
});
