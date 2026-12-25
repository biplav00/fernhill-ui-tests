import { type APIRequestContext } from '@playwright/test';

export async function deleteProduct(request: APIRequestContext, id: number, adminToken: string) {
  const response = await request.delete(`/api/admin/products/${id}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!response.ok()) throw new Error(`Could not delete product ${id}: ${response.status()} ${await response.text()}`);
}
