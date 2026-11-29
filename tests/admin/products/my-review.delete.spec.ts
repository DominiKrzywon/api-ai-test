import { expect, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('DELETE /api/v1/products/{productId}/reviews/mine', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('deletes the caller’s review', async ({ disposableUser, deliveredProduct, pendingReviewId }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await reviews.deleteMine(deliveredProduct, token);

    // then
    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');
    const saved = await reviews.mine(deliveredProduct, token);
    expect(saved.status()).toBe(200);
    const { review } = await saved.json();
    expect(review?.id).not.toBe(pendingReviewId);
  });
});
