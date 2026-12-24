import { requestToken, startTwoFactorSetup } from '@api/auth.client';
import { loginMessages, twoFactorStatus } from '@data/messages';
import { expect, test } from '@fixtures';
import { expiredTotp, nextTotp, totp, wrongTotp } from '@utils/totp';

test.describe('Two-factor setup', { tag: '@account' }, () => {
  test('TC-088 user can turn on two-factor login @regression', async ({ loginPage, accountPage, header, user }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await accountPage.setUpButton.click();

    await accountPage.turnOnTwoFactor(totp(await accountPage.twoFactorSecret.innerText()));

    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.on);
    await header.logout();
    await expect(header.loginLink).toBeVisible();
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(loginPage.error).toHaveText(loginMessages.codeRequired);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-089 a wrong code does not turn on two-factor login @regression', async ({
    page,
    loginPage,
    accountPage,
    user,
  }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await accountPage.setUpButton.click();

    await accountPage.turnOnTwoFactor(wrongTotp(await accountPage.twoFactorSecret.innerText()));

    await expect(accountPage.twoFactorError).toHaveText(loginMessages.invalidCode);
    await page.reload();
    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.off);
  });

  test('TC-090 user can turn off two-factor login @regression', async ({
    page,
    loginPage,
    accountPage,
    header,
    twoFactorUser,
  }) => {
    await loginPage.goto('/account');
    await loginPage.login(twoFactorUser.email, twoFactorUser.password);
    await loginPage.enterCode(totp(twoFactorUser.totpSecret));
    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.on);

    await accountPage.turnOffTwoFactor(nextTotp(twoFactorUser.totpSecret));

    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.off);
    await header.logout();
    await expect(header.loginLink).toBeVisible();
    await loginPage.goto();
    await loginPage.login(twoFactorUser.email, twoFactorUser.password);
    await expect(page).toHaveURL('/');
    await expect(header.userLink(twoFactorUser.name)).toBeVisible();
  });

  test('TC-091 a wrong code does not turn off two-factor login @regression', async ({
    page,
    loginPage,
    accountPage,
    twoFactorUser,
  }) => {
    await loginPage.goto('/account');
    await loginPage.login(twoFactorUser.email, twoFactorUser.password);
    await loginPage.enterCode(totp(twoFactorUser.totpSecret));

    await accountPage.turnOffTwoFactor(wrongTotp(twoFactorUser.totpSecret));

    await expect(accountPage.twoFactorError).toHaveText(loginMessages.invalidCode);
    await page.reload();
    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.on);
  });

  test('TC-092 unfinished setup leaves two-factor login off', async ({ page, loginPage, accountPage, user }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await accountPage.setUpButton.click();
    await expect(accountPage.twoFactorSecret).toBeVisible();

    await page.reload();

    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.off);
  });

  // The browser moves focus to the field that blocked the submit.
  test('TC-093 two-factor setup requires six digits', async ({ loginPage, accountPage, user }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await accountPage.setUpButton.click();

    await accountPage.turnOnTwoFactor('12345');

    await expect(accountPage.twoFactorCode).toBeFocused();
    await expect(accountPage.twoFactorCode).toHaveJSProperty('validity.patternMismatch', true);
  });

  test('TC-094 two-factor setup is refused when it is already on', async ({ request, twoFactorUser }) => {
    const code = totp(twoFactorUser.totpSecret);
    const { token } = await (await requestToken(request, { ...twoFactorUser, code })).json();

    const refused = await startTwoFactorSetup(request, token);

    expect(refused.status()).toBe(409);
  });

  test('TC-095 two-factor setup is blocked after 5 wrong codes', async ({ page, loginPage, accountPage, user }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await accountPage.setUpButton.click();
    const secret = await accountPage.twoFactorSecret.innerText();
    await accountPage.turnOnTwoFactorRepeatedly(wrongTotp(secret), 5);

    await accountPage.turnOnTwoFactor(totp(secret));

    await expect(accountPage.twoFactorError).toHaveText(loginMessages.tooManyAttempts);
    await page.reload();
    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.off);
  });

  test('TC-096 a used code cannot turn off two-factor login', async ({
    page,
    loginPage,
    accountPage,
    twoFactorUser,
  }) => {
    const code = totp(twoFactorUser.totpSecret);
    await loginPage.goto('/account');
    await loginPage.login(twoFactorUser.email, twoFactorUser.password);
    await loginPage.enterCode(code);

    await accountPage.turnOffTwoFactor(code);

    await expect(accountPage.twoFactorError).toHaveText(loginMessages.invalidCode);
    await page.reload();
    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.on);
  });

  test('TC-102 turning off two-factor login is blocked after 5 wrong codes', async ({
    page,
    loginPage,
    accountPage,
    twoFactorUser,
  }) => {
    await loginPage.goto('/account');
    await loginPage.login(twoFactorUser.email, twoFactorUser.password);
    await loginPage.enterCode(totp(twoFactorUser.totpSecret));
    await accountPage.turnOffTwoFactorRepeatedly(wrongTotp(twoFactorUser.totpSecret), 5);

    await accountPage.turnOffTwoFactor(nextTotp(twoFactorUser.totpSecret));

    await expect(accountPage.twoFactorError).toHaveText(loginMessages.tooManyAttempts);
    await page.reload();
    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.on);
  });

  test('TC-104 an expired code does not turn on two-factor login', async ({ page, loginPage, accountPage, user }) => {
    await loginPage.goto('/account');
    await loginPage.login(user.email, user.password);
    await accountPage.setUpButton.click();

    await accountPage.turnOnTwoFactor(expiredTotp(await accountPage.twoFactorSecret.innerText()));

    await expect(accountPage.twoFactorError).toHaveText(loginMessages.invalidCode);
    await page.reload();
    await expect(accountPage.twoFactorStatus).toHaveText(twoFactorStatus.off);
  });
});
