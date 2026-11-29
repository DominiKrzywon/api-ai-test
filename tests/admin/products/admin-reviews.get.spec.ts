import { expect, test } from '../../../fixtures/product-review';
import { ReviewsClient } from '../../../httpclients/reviews-client';

test.describe('GET /api/v1/admin/reviews', () => {
  let reviews: ReviewsClient;

  test.beforeEach(({ request }) => {
    reviews = new ReviewsClient(request);
  });

  test('returns a page of reviews to the administrator', async ({ adminToken }) => {
    // given
    // The administrator is authenticated.

    // when
    const response = await reviews.listAdmin(adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ content: expect.any(Array), totalElements: expect.any(Number) });
  });
});
