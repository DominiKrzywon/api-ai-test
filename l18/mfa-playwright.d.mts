import type { APIRequestContext } from '@playwright/test';

export function runMfaWithPlaywright(context: APIRequestContext, baseURL: string): Promise<void>;
export function runStandaloneMfa(baseURL: string): Promise<void>;
