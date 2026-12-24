import { type APIRequestContext, expect } from '@playwright/test';

const MAIL_URL = process.env.MAIL_URL ?? 'http://localhost:8025';

/** Waits for the email, because the shop sends it after it answers the sign-up. */
export async function confirmationLink(request: APIRequestContext, email: string): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(
      async () => {
        const response = await request.get(`${MAIL_URL}/view/latest.txt`, { params: { query: `to:"${email}"` } });
        link = (await response.text()).match(/http\S+\/confirm\?token=\S+/)?.[0];
        return link;
      },
      { message: `confirmation email to ${email}` },
    )
    .toBeDefined();
  return link!;
}
