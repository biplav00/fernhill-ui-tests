import { enableTwoFactor } from '@api/auth.client';
import { accountId, returnLinkFromOtherBrowser } from '@api/oauth.client';
import { pretendIdMessages } from '@data/messages';
import { newAccount } from '@data/users';
import { expect, test } from '@fixtures';

test.describe('Pretend ID sign-in', { tag: '@auth' }, () => {
  test('TC-077 new visitor can sign in with Pretend ID @smoke', async ({ page, loginPage, pretendIdPage, header }) => {
    const visitor = newAccount();
    await loginPage.goto();

    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(visitor);

    await expect(page).toHaveURL('/');
    await expect(header.userLink(visitor.name)).toBeVisible();
  });

  test('TC-078 returning visitor gets the same account @regression', async ({
    page,
    loginPage,
    pretendIdPage,
    header,
  }) => {
    const visitor = newAccount();
    await loginPage.goto();
    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(visitor);
    await expect(header.userLink(visitor.name)).toBeVisible();
    const firstId = await accountId(page.request);
    await header.logout();
    await expect(header.loginLink).toBeVisible();
    await loginPage.goto();

    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(visitor);

    await expect(header.userLink(visitor.name)).toBeVisible();
    expect(await accountId(page.request)).toBe(firstId);
  });

  // The name at the provider differs, so the shop's own name shows that this is the existing account.
  test('TC-079 existing user gets their own account with a verified email @regression', async ({
    page,
    loginPage,
    pretendIdPage,
    header,
    user,
  }) => {
    await loginPage.goto();

    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn({ email: user.email, name: 'Name at the provider' });

    await expect(page).toHaveURL('/');
    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-080 an unverified email cannot open an existing account @regression', async ({
    loginPage,
    pretendIdPage,
    header,
    user,
  }) => {
    await loginPage.goto();

    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(user, { verified: false });

    await expect(loginPage.error).toHaveText(pretendIdMessages.emailNotVerified);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-081 user can cancel the sign-in @regression', async ({ loginPage, pretendIdPage, header }) => {
    await loginPage.goto();
    await loginPage.pretendIdLink.click();

    await pretendIdPage.cancelButton.click();

    await expect(loginPage.error).toHaveText(pretendIdMessages.cancelled);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-082 Pretend ID cannot skip two-factor login @regression', async ({
    loginPage,
    pretendIdPage,
    header,
    twoFactorUser,
  }) => {
    await loginPage.goto();

    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(twoFactorUser);

    await expect(loginPage.error).toHaveText(pretendIdMessages.twoFactor);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-083 a sign-in that started in another browser is refused @regression', async ({
    request,
    loginPage,
    pretendIdPage,
    header,
  }) => {
    const link = await returnLinkFromOtherBrowser(request, newAccount());

    await pretendIdPage.returnToShop(link);

    await expect(loginPage.error).toHaveText(pretendIdMessages.otherBrowser);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-084 a sign-in with a changed state is refused @regression', async ({
    request,
    loginPage,
    pretendIdPage,
    header,
  }) => {
    const link = await returnLinkFromOtherBrowser(request, newAccount());
    await loginPage.goto();
    await loginPage.pretendIdLink.click();
    await expect(pretendIdPage.heading).toBeVisible();

    await pretendIdPage.returnToShop(link);

    await expect(loginPage.error).toHaveText(pretendIdMessages.otherBrowser);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-085 password still works after using Pretend ID', async ({ loginPage, pretendIdPage, header, user }) => {
    await loginPage.goto();
    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(user);
    await expect(header.userLink(user.name)).toBeVisible();
    await header.logout();
    await expect(header.loginLink).toBeVisible();
    await loginPage.goto();

    await loginPage.login(user.email, user.password);

    await expect(header.userLink(user.name)).toBeVisible();
  });

  test('TC-086 an invalid sign-in code is refused', async ({ page, loginPage, pretendIdPage, header }) => {
    await loginPage.goto();
    await loginPage.pretendIdLink.click();
    await expect(pretendIdPage.heading).toBeVisible();
    const state = new URL(page.url()).searchParams.get('state');

    await pretendIdPage.returnToShop(`/api/auth/oauth/callback?code=made-up&state=${state}`);

    await expect(loginPage.error).toHaveText(pretendIdMessages.noValidAnswer);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-100 an unverified email cannot create an account @regression', async ({
    loginPage,
    pretendIdPage,
    header,
  }) => {
    await loginPage.goto();

    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(newAccount(), { verified: false });

    await expect(loginPage.error).toHaveText(pretendIdMessages.emailNotVerified);
    await expect(header.loginLink).toBeVisible();
  });

  test('TC-101 returning visitor cannot skip two-factor login they turned on later @regression', async ({
    request,
    loginPage,
    pretendIdPage,
    header,
    user,
  }) => {
    await loginPage.goto();
    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(user);
    await expect(header.userLink(user.name)).toBeVisible();
    await header.logout();
    await expect(header.loginLink).toBeVisible();
    await enableTwoFactor(request, user);
    await loginPage.goto();

    await loginPage.pretendIdLink.click();
    await pretendIdPage.signIn(user);

    await expect(loginPage.error).toHaveText(pretendIdMessages.twoFactor);
    await expect(header.loginLink).toBeVisible();
  });
});
