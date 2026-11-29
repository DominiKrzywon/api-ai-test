import { expect, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('GET /api/v1/products/{productId}/reviews', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('lists the approved review', async ({ disposableUser, deliveredProduct, approvedReviewId }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await reviews.list(deliveredProduct, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      content: [expect.objectContaining({ id: approvedReviewId, rating: 5, status: 'APPROVED' })],
    });
  });
});
