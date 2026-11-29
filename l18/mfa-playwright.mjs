import { request } from '@playwright/test';
import { runMfaLifecycle } from './mfa-poc.mjs';

export async function runMfaWithPlaywright(context, baseURL) {
  await runMfaLifecycle(baseURL, async (url, options) => {
    const response = await context.fetch(url.toString(), {
      method: options.method,
      headers: options.headers,
      data: options.body,
      maxRedirects: 0,
      timeout: 10_000,
    });

    return { status: response.status(), text: () => response.text() };
  });
}

export async function runStandaloneMfa(baseURL) {
  const context = await request.newContext({ extraHTTPHeaders: { Accept: 'application/json' } });
  try {
    await runMfaWithPlaywright(context, baseURL);
  } finally {
    await context.dispose();
  }
}
