# API test plan — lesson 7

> Last updated: 2026-08-24  
> Start with the lowest numbered unfinished operation and work downward. If an operation has an unmet prerequisite, skip it temporarily and continue with the next ready operation.

## Goal

Build a maintainable Playwright API regression suite for the course API. Each documented HTTP operation should have focused coverage for its stable happy path and its main safe negative and authorization paths.

## Contract baseline

The sources have the following precedence:

1. `https://awesome.byst.re` live behavior — authoritative.
2. The live `GET /v3/api-docs` document — current deployed inventory and documented responses.
3. `../api-docs.json` — useful local snapshot, but currently behind the deployment.
4. `../test-secure-backend` — explains validation, authorization, state changes, cleanup needs, and integration dependencies; it does not override live behavior.

### Known contract drift

The live OpenAPI document was fetched on 2026-08-24.

| Item | Local `../api-docs.json` | Live API |
| --- | ---: | ---: |
| Documented operations | 42 | **53** |
| Public operations | 8 | **9** |
| Bearer-protected operations | 34 | **44** |

The local snapshot is missing:

- six MFA operations: status, setup, confirm, second-factor sign-in, recovery-code replacement, and disable;
- `POST /api/v1/users/sso/exchange`;
- four admin inventory operations.

The live document also adds response codes to 16 operations already present locally, including `400` for refresh, prompt updates, product/order reads, and traffic-log filtering; `429` for Ollama operations; and several product/cart responses. The endpoint tables below therefore use the **live** response codes.

## Current coverage

Coverage counts documented business operations, not test cases, fixtures, helpers, Swagger UI, or OpenAPI smoke checks.

| Metric | Current | Target |
| --- | ---: | ---: |
| Live documented operations | 53 | 53 |
| Operations with a dedicated business spec | 5 | 53 |
| Dedicated-spec coverage | **9.4%** | **100%** |
| Public operations with a spec | 3 / 9 | 9 / 9 |
| Bearer-protected operations with a spec | 2 / 44 | 44 / 44 |
| Remaining operations | 48 | 0 |

Existing business specs:

| Operation | Spec | State |
| --- | --- | --- |
| `POST /api/v1/users/signin` | `tests/api/users/signin.spec.ts` | ✅ Existing |
| `POST /api/v1/users/signup` | `tests/api/users/signup.spec.ts` | ✅ Existing |
| `GET /api/v1/users/me` | `tests/api/users/me.spec.ts` | ✅ Existing |
| `POST /api/v1/users/refresh` | `tests/api/users/refresh.spec.ts` | 🟨 Focused pass; full suite blocked |
| `POST /api/v1/users/logout` | `tests/api/users/logout.spec.ts` | 🟨 Focused pass; full suite blocked |

The OpenAPI and Swagger UI smoke specs remain valuable, but they do not count as business-operation coverage. The execution record in `api-test-plan-history.md` refers to lesson 5, so it is not treated as current lesson 7 verification. Current refresh/logout verification is recorded below.

## Why this order

The backend review identified six factors that increase test difficulty:

1. no setup versus generated-user, resource, or admin setup;
2. read-only behavior versus persistent mutation;
3. one request versus a multi-endpoint lifecycle;
4. deterministic JSON versus binary, asynchronous, or SSE responses;
5. isolated user data versus shared catalog, inventory, or rate limits;
6. first-party behavior versus OIDC, email, or Ollama dependencies.

Within each stage, implement operations from top to bottom. Documented responses are always shown in ascending status-code order.

Status notation:

- ⬜ Ready — not implemented; still requires mandatory live `curl` exploration before coding.
- 🧭 Explored — live behavior is recorded and implementation is next.
- 🟨 Focused pass; full suite blocked — the dedicated spec passes, but the definition of done is not met because the complete lesson suite cannot run for a named reason.
- ⚠️ Prerequisite — do not start the success path until the named dependency exists.
- ✅ Existing — a dedicated spec already exists; focused and full-suite verification must still be recorded after future changes.

## Stage 1 — quick, isolated reads

These operations are the best starting point: they are read-only or idempotent, need little setup, and return ordinary JSON or an empty body.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 1 | `GET /api/v1/traffic/info` | Public | `200` | Static JSON; no account or test data. | ⬜ Ready |
| 2 | `GET /api/v1/products` | Bearer | `200`, `401`, `404` | Assert product structure, not catalog size/order; investigate when the documented `404` is reachable. | ⬜ Ready |
| 3 | `GET /api/v1/cart` | Bearer | `200`, `401` | A generated user provides a deterministic empty cart. | ⬜ Ready |
| 4 | `DELETE /api/v1/cart` | Bearer | `204`, `401` | Idempotent for a generated user's empty cart. | ⬜ Ready |
| 5 | `GET /api/v1/orders` | Bearer | `200`, `400`, `401` | Start with an empty page; validate paging/filter errors separately. | ⬜ Ready |
| 6 | `GET /api/v1/users/2fa/status` | Bearer | `200`, `401` | A new local account should have a simple unenrolled state. | ⬜ Ready |
| 7 | `GET /api/v1/ollama/chat/tools/definitions` | Bearer | `200`, `401` | Static backend definitions; no Ollama call is made. | ⬜ Ready |
| 8 | `GET /api/v1/users` | Bearer | `200`, `401` | Assert the generated user is present; never snapshot the shared list. | ⬜ Ready |
| 9 | `GET /api/v1/users/{username}` | Bearer | `200`, `401`, `404` | Use the generated user's username and a unique missing username. | ⬜ Ready |
| 10 | `GET /api/v1/products/{id}` | Bearer | `200`, `400`, `401`, `404` | Select an ID from the product list; do not hard-code a seeded ID. | ⬜ Ready |
| 11 | `GET /api/v1/users/chat-system-prompt` | Bearer | `200`, `401` | Assert the response field and type, not the server's configurable default text. | ⬜ Ready |
| 12 | `GET /api/v1/users/tool-system-prompt` | Bearer | `200`, `401` | Same pattern as the chat prompt, with its own spec. | ⬜ Ready |

## Stage 2 — isolated mutations and observable reads

These remain self-contained with a generated account, but need persistence checks, binary assertions, or bounded polling.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 13 | `PUT /api/v1/users/chat-system-prompt` | Bearer | `200`, `400`, `401` | Update, read back, and rely on deletion of the generated user for cleanup. | ⬜ Ready |
| 14 | `PUT /api/v1/users/tool-system-prompt` | Bearer | `200`, `400`, `401` | Mirror the chat-prompt strategy in a separate operation spec. | ⬜ Ready |
| 15 | `PUT /api/v1/users/{username}` | Bearer | `200`, `400`, `401`, `403`, `404` | Cover self-edit, forbidden edit of another user, and ignored role injection. | ⬜ Ready |
| 16 | `POST /api/v1/qr/create` | Bearer | `200`, `400`, `401`, `429` | Assert `image/png`, PNG signature, and non-empty bytes; do not snapshot the image. | ⬜ Ready |
| 17 | `GET /api/v1/users/me/email-events` | Bearer | `200`, `401` | Assert list/event structure; use bounded polling only when coupled to an email-producing action. | ⬜ Ready |
| 18 | `GET /api/v1/traffic/logs` | Public | `200`, `400` | Use filters and small pages; assert shape without depending on global log count or order ties. | ⬜ Ready |
| 19 | `GET /api/v1/traffic/logs/{correlationId}` | Public | `200`, `404` | Create a uniquely identifiable request, poll the list, then fetch its correlation ID. | ⬜ Ready |

## Stage 3 — token and account lifecycle

Use specialized fixtures here. The ordinary `authenticatedUser` teardown must not reuse a refresh token that the test has rotated or an account that the test has already deleted.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 20 | `POST /api/v1/users/refresh` | Public | `200`, `400`, `401`, `429` | Expose the refresh token, verify rotation, and confirm reuse is rejected without leaking token values. | 🟨 Focused pass; full suite blocked |
| 21 | `POST /api/v1/users/logout` | Bearer | `200`, `401` | Verify refresh-token revocation; the backend intentionally does not revoke an already issued access JWT. | 🟨 Focused pass; full suite blocked |
| 22 | `DELETE /api/v1/users/{username}/right-to-be-forgotten` | Bearer | `204`, `401`, `403`, `404` | Own the lifecycle and suppress normal teardown after the account deletes itself. | ⬜ Ready |

### Live exploration — refresh and logout (2026-08-24)

Raw `curl` checks used one generated account and removed it with right-to-be-forgotten (`204`) after a final fresh sign-in. Tokens and account values were not printed or retained.

`POST /api/v1/users/refresh`:

- a valid login-issued refresh token returned `200 application/json` with exactly `token` and `refreshToken`;
- the new access token had JWT structure and the new refresh token differed from the submitted token;
- an omitted `refreshToken` returned `400 application/json` with `{ "refreshToken": "must not be blank" }`;
- reuse of the already rotated original token returned `401 application/json` with `{ "message": "Invalid refresh token" }`;
- the replacement token remained usable (`200`) after reuse of the original token. This differs from the reviewed backend `RefreshTokenService.rotateToken`, which attempts to revoke the token family on reuse. Treat this as a suspected deployment/backend mismatch and do not lock family revocation into the regression suite without a contract decision;
- `429` was intentionally not forced against the shared API.

`POST /api/v1/users/logout`:

- a valid access token returned `200` with an empty body and no content type;
- the same access JWT still authenticated `GET /api/v1/users/me` with `200` after logout;
- the refresh token from that login returned `401` with `{ "message": "Invalid refresh token" }` after logout;
- no access token returned `401` with `{ "message": "Unauthorized" }`;
- an invalid access token returned `401` with `{ "message": "Invalid or expired token" }`;
- all observed responses included `Cache-Control: no-cache, no-store, max-age=0, must-revalidate`.

### Implementation and verification — refresh and logout (2026-08-24)

- Extended `AuthClient` with refresh and logout actions, including explicit missing/invalid-auth request methods.
- Added refresh request/response and validation-error types.
- Extended `authenticatedUser` with the login-issued refresh token; cleanup continues to use the access JWT.
- Added `tests/api/users/refresh.spec.ts`: `200` rotation, `400` missing field, `401` unknown token, and `401` rotated-token reuse.
- Added `tests/api/users/logout.spec.ts`: `200` logout with refresh-token revocation, plus `401` for missing and invalid access tokens.
- Installed the locked lesson dependencies with `npm ci` after the first run reported missing `dotenv`.
- Focused refresh run: `npm test -- tests/api/users/refresh.spec.ts` — **4 passed**.
- Focused logout run: `npm test -- tests/api/users/logout.spec.ts` — **3 passed**.
- Final combined focused run after the given/when/then cleanup: `npm test -- tests/api/users/refresh.spec.ts tests/api/users/logout.spec.ts` — **7 passed**.
- Fixture regression run: `npm test -- tests/api/users/me.spec.ts` — **3 passed**.
- Final full-suite command: `npm test` — **blocked during collection** because `API_LOGIN_USERNAME` is not configured; `signin.spec.ts` and `signup.spec.ts` import the required configured-account values. Do not record a full-suite pass until `API_LOGIN_USERNAME`, `API_LOGIN_PASSWORD`, and `API_USER_EMAIL` are supplied and the command succeeds.
- `429` remains uncovered because deliberately exhausting the shared API rate limit would be disruptive.

## Stage 4 — cart and order lifecycle

Use a generated user and choose a currently available product dynamically. Each operation owns its setup. Do not make one spec depend on another spec's output.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 23 | `POST /api/v1/cart/items` | Bearer | `200`, `400`, `401`, `404` | Select an in-stock product and clean the generated user's cart. | ⬜ Ready |
| 24 | `PUT /api/v1/cart/items/{productId}` | Bearer | `200`, `400`, `401`, `404` | Seed the item in setup; cover quantity change and quantity zero. | ⬜ Ready |
| 25 | `DELETE /api/v1/cart/items/{productId}` | Bearer | `200`, `400`, `401`, `404` | Seed one item and assert the returned cart no longer contains it. | ⬜ Ready |
| 26 | `POST /api/v1/orders` | Bearer | `201`, `400`, `401` | Populate the cart, provide a valid address, and verify the cart is cleared. | ⬜ Ready |
| 27 | `GET /api/v1/orders/{id}` | Bearer | `200`, `400`, `401`, `404` | Create an order; verify owner access and concealment of another user's order. | ⬜ Ready |
| 28 | `POST /api/v1/orders/{id}/cancel` | Bearer | `200`, `400`, `401`, `403`, `404` | Create a cancellable order and verify its state transition and ownership rule. | ⬜ Ready |

## Stage 5 — asynchronous email and password recovery

These operations trigger asynchronous work or need data that is not returned directly by the initiating request. Avoid fixed sleeps and shared-inbox assumptions.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 29 | `POST /api/v1/users/password/forgot` | Public | `202`, `400`, `429` | Use a generated account and verify the enumeration-resistant response; do not exercise `429` by flooding the shared API. | ⬜ Ready |
| 30 | `POST /api/v1/email` | Bearer | `200`, `400`, `401`, `429` | Verify queue acceptance, then correlate the generated user's event with bounded polling. | ⬜ Ready |
| 31 | `POST /api/v1/users/password/reset` | Public | `200`, `400`, `429` | A successful test needs a safe way to retrieve the generated user's raw reset token; email-event metadata alone may not expose it. | ⚠️ Reset-token retrieval strategy |

## Stage 6 — administrator operations

Public signup always creates `ROLE_CLIENT`; backend authorization uses `ROLE_ADMIN`. These operations therefore need separately configured admin credentials. Admin tests must create disposable targets and must never mutate or delete shared seeded resources.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 32 | `GET /api/v1/orders/admin` | Admin | `200`, `400`, `401`, `403` | First admin fixture proof: page structure plus anonymous/client denial. | ⚠️ Admin fixture |
| 33 | `GET /api/v1/admin/inventory` | Admin | `200`, `401`, `403` | Read-only page and filters; assert structure, not shared counts. | ⚠️ Admin fixture |
| 34 | `GET /api/v1/admin/inventory/{productId}` | Admin | `200`, `401`, `403` | Select a product dynamically and assert quantity/status structure. | ⚠️ Admin fixture |
| 35 | `POST /api/v1/products` | Admin | `201`, `400`, `401`, `403`, `404` | Create a uniquely named disposable product and delete it in teardown. | ⚠️ Admin fixture |
| 36 | `PUT /api/v1/products/{id}` | Admin | `200`, `400`, `401`, `403`, `404` | Create a disposable product, update it, verify persistence, then delete it. | ⚠️ Admin fixture |
| 37 | `DELETE /api/v1/products/{id}` | Admin | `204`, `400`, `401`, `403`, `404` | Delete only a product created by that test; make teardown idempotent. | ⚠️ Admin fixture |
| 38 | `DELETE /api/v1/users/{username}` | Admin | `204`, `401`, `403`, `404` | Create a generated client as the target; never delete configured accounts. | ⚠️ Admin fixture |
| 39 | `POST /api/v1/admin/inventory/{productId}/adjustments` | Admin | `201`, `401`, `403` | Use a disposable product and unique `requestId`; verify idempotency and actor. | ⚠️ Admin fixture and disposable product |
| 40 | `GET /api/v1/admin/inventory/{productId}/movements` | Admin | `200`, `401`, `403` | Create a unique adjustment, then assert it appears in newest-first history. | ⚠️ Admin fixture and adjustment setup |
| 41 | `PUT /api/v1/orders/{id}/status` | Admin | `200`, `400`, `401`, `403`, `404` | Create an order as a client, then exercise only supported admin state transitions. | ⚠️ Admin fixture and created order |

## Stage 7 — MFA and external identity

MFA is a time-sensitive multi-operation workflow. Build one reusable TOTP helper from the setup secret and keep tests tolerant of a 30-second boundary. Recovery codes are secrets and must never be logged. SSO additionally needs a controlled OIDC issuer and token.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 42 | `POST /api/v1/users/2fa/setup` | Bearer | `200`, `401`, `409`, `429` | Assert Base32 secret, `otpauth://` URI, and QR data URI structurally. | ⬜ Ready after TOTP helper design |
| 43 | `POST /api/v1/users/2fa/confirm` | Bearer | `200`, `400`, `401`, `409`, `410`, `429` | Generate a current TOTP and capture one-time recovery codes securely; expiry may be unsafe to force live. | ⬜ Ready after setup fixture |
| 44 | `POST /api/v1/users/signin/2fa` | Public | `200`, `400`, `401`, `429` | Enroll first, obtain a password challenge, complete it once, and prove replay rejection. | ⬜ Ready after confirmed MFA fixture |
| 45 | `POST /api/v1/users/2fa/recovery-codes` | Bearer | `200`, `400`, `401`, `409`, `429` | Strong reauthentication with password plus fresh TOTP; prove old codes become invalid. | ⬜ Ready after confirmed MFA fixture |
| 46 | `POST /api/v1/users/2fa/disable` | Bearer | `200`, `400`, `401`, `409`, `429` | Disable with password plus TOTP/recovery code and verify subsequent ordinary sign-in. | ⬜ Ready after confirmed MFA fixture |
| 47 | `POST /api/v1/users/sso/exchange` | Public | `200`, `400`, `401`, `404`, `409` | Success needs a short-lived test OIDC ID token; cover disabled-provider and account-conflict behavior only if controllable. | ⚠️ Controlled OIDC provider/token |

## Stage 8 — Ollama streaming integrations

These are last because they depend on SSE collection, a live model, dynamic output, rate limits, and failure behavior owned by another service. The ordinary tool-definition GET is intentionally much earlier in the queue because it does not call Ollama.

| # | Operation | Access | Live responses | Main test-design note | State |
| ---: | --- | --- | --- | --- | --- |
| 48 | `POST /api/v1/ollama/generate` | Bearer | `200`, `400`, `401`, `404`, `429`, `500` | Build an SSE collector and select a deterministic available model before asserting streamed structure. | ⚠️ Model and SSE strategy |
| 49 | `POST /api/v1/ollama/chat` | Bearer | `200`, `400`, `401`, `404`, `429`, `500` | Send complete client-side history and assert roles/chunks structurally, not prose. | ⚠️ Model and SSE strategy |
| 50 | `POST /api/v1/ollama/chat/tools` | Bearer | `200`, `400`, `401`, `429`, `500` | Requires SSE plus deterministic tool-call/tool-result sequencing and product data. | ⚠️ Model, SSE, and tool-call strategy |

## Per-operation workflow

Before implementation:

1. Re-read the operation in the **live** OpenAPI document and compare it with `../api-docs.json`.
2. Review the relevant controller, service, DTO validation, exception mapping, security rule, and backend endpoint tests.
3. Explore the live API with raw `curl`: the intended happy path plus the main safe validation/auth/not-found cases.
4. Record observed status codes, response shape, stable fields, dynamic fields, and contract discrepancies in this plan.

During implementation:

1. Keep **one HTTP operation per spec file**. Different methods on the same path use different files, for example `chat-system-prompt.get.spec.ts` and `chat-system-prompt.put.spec.ts`.
2. Initialize HTTP clients in `test.beforeEach`, following `tests/api/users/me.spec.ts` and the lesson 5 reference pattern.
3. Mark phases with `// given`, `// when`, and `// then`.
4. Order test groups by response code ascending: `200` → `201` → `202` → `204` → `400` → `401` → `403` → `404` → `409` → `410` → `422` → `429` → `500`.
5. Prefer structural assertions for generated IDs, timestamps, pagination, logs, binary output, email events, and streamed chunks.
6. Never manufacture `429` or `500` on the shared API unless a deterministic, non-disruptive mechanism exists.

After implementation:

1. Run the new or changed spec first: `npm test -- <spec-path>`.
2. Once it passes, run the full lesson 7 suite: `npm test`.
3. Review the diff and update this plan with exploration results, files added, focused-run result, full-suite result, and revised coverage.

## Definition of done

An operation is complete only when:

- its dedicated method-specific spec exists;
- live behavior has been explored and discrepancies are recorded;
- clients are initialized in setup and tests follow given/when/then;
- scenarios are ordered by ascending response code;
- success and the main safe negative/auth cases are covered;
- data is generated, isolated, parallel-safe, and cleaned up;
- no credentials, JWTs, refresh tokens, MFA secrets, recovery codes, or reset tokens are logged;
- the focused spec passes;
- the full lesson 7 suite passes;
- this dashboard and the operation state are updated in the same change.

## Maintenance rules

- Re-fetch the live OpenAPI document before starting a new operation or when the contract changes.
- Update the local operation count only from the authoritative live inventory; explicitly record drift from `../api-docs.json`.
- Never turn suspected buggy behavior into a regression expectation without confirming that it is intended.
- Do not use shared seeded users or products as mutation targets.
- Use bounded polling with a clear timeout for asynchronous behavior; never use fixed sleeps.
- Treat a missing prerequisite as a reason to skip to the next ready operation, not as a reason to stop easier coverage.
