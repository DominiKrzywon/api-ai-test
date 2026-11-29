import { expect, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('GET /api/v1/products/{productId}/reviews/mine', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('returns the author’s pending review', async ({ disposableUser, deliveredProduct, pendingReviewId }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await reviews.mine(deliveredProduct, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ review: { id: pendingReviewId, status: 'PENDING' } });
  });
});
