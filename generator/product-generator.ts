import { randomUUID } from 'node:crypto';
import type { CreateProductRequest } from '../types/products';

export function generateProduct(): CreateProductRequest {
  return {
    name: `L12 API test ${randomUUID()}`,
    description: 'Disposable product for the L12 admin suite',
    price: 19.99,
    stockQuantity: 5,
    category: 'Electronics',
    imageUrl: 'https://example.com/l12-test-product.png',
  };
}
