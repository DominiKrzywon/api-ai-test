import { expect, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('PUT /api/v1/admin/reviews/{id}/moderation', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('approves a pending review and makes it visible', async ({ adminToken, disposableUser, deliveredProduct, pendingReviewId }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await reviews.approve(pendingReviewId, adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id: pendingReviewId, status: 'APPROVED' });
    const published = await reviews.list(deliveredProduct, token);
    expect(published.status()).toBe(200);
    expect(await published.json()).toMatchObject({ content: [expect.objectContaining({ id: pendingReviewId })] });
  });
});
