import { type APIRequestContext } from '@playwright/test';

export async function createReview(
  request: APIRequestContext,
  productId: number,
  review: { rating: number; body: string },
  userToken: string,
) {
  const response = await request.post(`/api/products/${productId}/reviews`, {
    data: review,
    headers: { Authorization: `Bearer ${userToken}` },
  });
  if (!response.ok()) throw new Error(`Could not write a review: ${response.status()} ${await response.text()}`);
}
