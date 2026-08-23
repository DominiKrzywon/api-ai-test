# API test plan

## POST /api/v1/users/signin

### Current coverage

- `tests/api/users/signin.spec.ts` covers responses in ascending status-code order: `200`, `400`, and `422`.
- `200` asserts the configured user's JWT session fields.
- `400` asserts the documented minimum-length validation errors.
- `422` asserts the invalid-credentials response.

### Credential configuration

- `support/config.ts` requires `API_LOGIN_USERNAME` and `API_LOGIN_PASSWORD`; no real credentials are stored in source files.
- `playwright.config.ts` loads ignored `.env` and `.env.local` files through `dotenv`; CI supplies the same variables from its secret store.
- `.env.example` documents required variables without values.

### Validation - 2026-08-23

- With no credentials configured, test discovery failed fast with `Missing required environment variable: API_LOGIN_USERNAME`.
- With credentials supplied through process environment variables, `npm test -- tests/api/users/signin.spec.ts` passed: 3 tests (`200`, `400`, `422`).
- The full L2 suite, `npm test`, passed: 3 tests (`200`, `400`, `422`).
