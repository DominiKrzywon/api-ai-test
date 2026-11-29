import { expect, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('GET /api/v1/products/{productId}/reviews/summary', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('counts the approved review in the rating summary', async ({ disposableUser, deliveredProduct, approvedReviewId }) => {
    // given
    const { token } = disposableUser;
    expect(approvedReviewId).toEqual(expect.any(Number));

    // when
    const response = await reviews.summary(deliveredProduct, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ productId: deliveredProduct, averageRating: 5, reviewCount: 1 });
  });
});
