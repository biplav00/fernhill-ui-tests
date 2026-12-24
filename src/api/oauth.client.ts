import { type APIRequestContext } from '@playwright/test';

/** Signs in at the provider outside the browser, and returns the unused link back to the shop with its valid code. */
export async function returnLinkFromOtherBrowser(request: APIRequestContext, who: { name: string; email: string }) {
  const provider = new URL((await request.get('/api/auth/oauth/start')).url());
  const response = await request.post(`${provider.origin}${provider.pathname}`, {
    form: {
      ...Object.fromEntries(provider.searchParams),
      name: who.name,
      email: who.email,
      verified: 'yes',
      decision: 'allow',
    },
    maxRedirects: 0,
  });
  const link = response.headers().location;
  if (!link) throw new Error(`The provider gave no return link: ${response.status()} ${await response.text()}`);
  return link;
}

/** The ID of the account that this request context is logged in to. */
export async function accountId(request: APIRequestContext): Promise<number> {
  const response = await request.get('/api/auth/me');
  if (!response.ok()) throw new Error(`Not logged in: ${response.status()}`);
  return (await response.json()).user.id;
}
