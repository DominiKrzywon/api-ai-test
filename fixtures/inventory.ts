import { mergeTests } from '@playwright/test';
import { expect, test as productTest, withDisposableProduct } from './disposable-product';
import { test as userTest } from './disposable-user';
import type { ProductResponse } from '../types/products';

const test = mergeTests(productTest, userTest).extend<{ otherProduct: ProductResponse }>({
  otherProduct: async ({ request, adminToken }, use) => {
    await withDisposableProduct(request, adminToken, use);
  },
});

export { expect, test };
