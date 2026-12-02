import { test } from '@playwright/test';

test.use({ trace: 'off' });

test('enrolls, signs in with TOTP, rotates recovery codes and disables MFA', async ({ request, baseURL }) => {
  test.setTimeout(150_000);

  // given: an isolated account created by the lifecycle helper
  if (!baseURL) {
    throw new Error('The MFA lifecycle test requires a configured baseURL');
  }

  // when: the account enrolls and completes the MFA lifecycle
  // then: each response and account state is verified inside the lifecycle helper
  const { runMfaWithPlaywright } = await import('../../../l18/mfa-playwright.mjs');
  await runMfaWithPlaywright(request, baseURL);
});
