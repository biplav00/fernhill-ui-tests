import { type APIRequestContext, expect } from '@playwright/test';

const MAIL_URL = process.env.MAIL_URL ?? 'http://localhost:8025';

/** Waits for the email, because the shop sends it after it answers the request. */
async function linkFromEmail(request: APIRequestContext, email: string, pattern: RegExp, olderLink?: string) {
  let link: string | undefined;
  await expect
    .poll(
      async () => {
        const response = await request.get(`${MAIL_URL}/view/latest.txt`, { params: { query: `to:"${email}"` } });
        link = (await response.text()).match(pattern)?.[0];
        return link !== undefined && link !== olderLink;
      },
      { message: `new link emailed to ${email}` },
    )
    .toBe(true);
  return link!;
}

export const confirmationLink = (request: APIRequestContext, email: string) =>
  linkFromEmail(request, email, /http\S+\/confirm\?token=\S+/);

/** Give the older link when the user already has one, to wait for the next email. */
export const resetLink = (request: APIRequestContext, email: string, olderLink?: string) =>
  linkFromEmail(request, email, /http\S+\/reset\?token=\S+/, olderLink);
