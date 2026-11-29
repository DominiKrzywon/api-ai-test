import { runStandaloneMfa } from './mfa-playwright.mjs';

await runStandaloneMfa(process.argv[2] ?? 'https://aitesters.byst.re');
