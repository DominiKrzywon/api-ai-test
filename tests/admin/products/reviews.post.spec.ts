import { expect, reviewContent, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('POST /api/v1/products/{productId}/reviews', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('creates a pending review for a delivered product', async ({ disposableUser, deliveredProduct }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await reviews.create(deliveredProduct, reviewContent, token);

    // then
    expect(response.status()).toBe(201);
    try {
      expect(await response.json()).toMatchObject({
        productId: deliveredProduct, username: disposableUser.user.username, status: 'PENDING', ...reviewContent,
      });
    } finally {
      const deleted = await reviews.deleteMine(deliveredProduct, token);
      expect(deleted.status()).toBe(204);
    }
  });
});
