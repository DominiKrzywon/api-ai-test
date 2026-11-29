import { expect, reviewContent, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('PUT /api/v1/products/{productId}/reviews/mine', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('returns an approved review to moderation after editing', async ({ disposableUser, deliveredProduct, approvedReviewId }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await reviews.updateMine(deliveredProduct, { ...reviewContent, rating: 4 }, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id: approvedReviewId, status: 'PENDING', rating: 4 });
  });
});
