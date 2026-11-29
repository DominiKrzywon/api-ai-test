import { expect, test as checkoutTest } from './checkout';
import { OrdersClient } from '../httpclients/orders-client';
import { ReviewsClient } from '../httpclients/reviews-client';

export const reviewContent = {
  rating: 5,
  title: 'Great product',
  body: 'The product arrived in perfect condition.',
};

interface ReviewFixtures {
  deliveredProduct: number;
  pendingReviewId: number;
  approvedReviewId: number;
}

const test = checkoutTest.extend<ReviewFixtures>({
  deliveredProduct: async ({ request, adminToken, pendingOrder, disposableProduct }, use) => {
    const orders = new OrdersClient(request);
    for (const status of ['PAID', 'SHIPPED', 'DELIVERED'] as const) {
      const response = await orders.updateStatus(pendingOrder.id, status, adminToken);
      expect(response.status(), `Set order status to ${status}`).toBe(200);
    }
    await use(disposableProduct.id);
  },

  pendingReviewId: async ({ request, deliveredProduct, disposableUser }, use) => {
    const reviews = new ReviewsClient(request);
    const { token } = disposableUser;
    const response = await reviews.create(deliveredProduct, reviewContent, token);
    expect(response.status(), 'Create a pending review').toBe(201);
    const { id } = await response.json();
    try {
      await use(id);
    } finally {
      const deleted = await reviews.deleteMine(deliveredProduct, token);
      expect([204, 404], 'Clean up the review').toContain(deleted.status());
    }
  },

  approvedReviewId: async ({ request, adminToken, pendingReviewId }, use) => {
    const reviews = new ReviewsClient(request);
    const response = await reviews.approve(pendingReviewId, adminToken);
    expect(response.status(), 'Approve the review').toBe(200);
    await use(pendingReviewId);
  },
});

export { expect, test };
