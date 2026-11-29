import { expect, test as userTest } from './authenticated-user';
import { CartClient } from '../httpclients/cart-client';
import { ProductsClient } from '../httpclients/products-client';
import type { ProductResponse } from '../types/products';

const test = userTest.extend<{ catalogProduct: ProductResponse; cartItem: ProductResponse }>({
  catalogProduct: async ({ request, authenticatedUser }, use) => {
    const products = new ProductsClient(request);
    const response = await products.getProducts(authenticatedUser.token);
    expect(response.status(), 'Read the course catalog').toBe(200);

    const catalog = (await response.json()) as ProductResponse[];
    const product = catalog.find(({ stockQuantity }) => stockQuantity >= 2);
    if (!product) {
      throw new Error('The course catalog needs a product with at least two units in stock');
    }
    await use(product);
  },

  cartItem: async ({ request, authenticatedUser, catalogProduct }, use) => {
    const cart = new CartClient(request);
    const response = await cart.addItem(catalogProduct.id, 1, authenticatedUser.token);
    expect(response.status(), 'Stock the isolated client cart').toBe(200);
    await use(catalogProduct);
  },
});

export { expect, test };
