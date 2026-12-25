import { test as base } from '@playwright/test';
import { deleteProduct } from '@api/admin.client';
import { createProduct, createUser } from '@api/lab.client';
import { type NewProduct, type TestProduct } from '@data/products';

type ProductFixtures = {
  /** Makes a product and deletes it after the test. */
  makeProduct: (product: NewProduct) => Promise<TestProduct>;
};

export const test = base.extend<ProductFixtures>({
  makeProduct: async ({ request }, use) => {
    const ids: number[] = [];
    await use(async (input) => {
      const product = await createProduct(request, input);
      ids.push(product.id);
      return product;
    });
    if (!ids.length) return;
    const { token } = await createUser(request, { role: 'admin' });
    for (const id of ids) await deleteProduct(request, id, token);
  },
});
