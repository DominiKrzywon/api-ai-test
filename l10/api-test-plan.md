# API Test Plan

This plan is based on `api-docs.json` and a quick backend code review in
`../test-secure-backend`. Its main purpose is to keep the API suite easy to
grow, easy to review, and ordered so the simplest endpoints come first.

## Current Baseline

Already covered in `l7/tests/api`:

| Endpoint | Auth | Status | Notes |
| --- | --- | --- | --- |
| `POST /api/v1/users/signup` | Public | Done | Public registration flow. |
| `POST /api/v1/users/signin` | Public | Done | Produces access and refresh tokens. |
| `GET /api/v1/users/me` | Bearer | Done | Confirms authenticated fixture/client setup. |
| OpenAPI smoke checks | Public | Done | `api-docs` and Swagger UI checks exist. |

## Working Rules

- Keep one test file per endpoint operation.
- Same URL with different HTTP methods means separate files.
- Initialize HTTP clients in test setup, following `l5/tests/api/users/me.spec.ts`.
- Use `given` for setup, `when` for the tested action, and `then` for assertions.
- In each spec, order tests by expected response code ascending: `200`, `201`, `202`, `204`, then `400`, `401`, `403`, `404`, `409`, `422`, `429`.
- When an endpoint behavior is unclear, check `api-docs.json`, backend code, or the live app before adding the test.
- Run newly created tests first. After they pass, run the whole suite to catch regressions.

Suggested file naming:

| Endpoint | File |
| --- | --- |
| `POST /api/v1/users/refresh` | `tests/api/users/refresh.spec.ts` |
| `PUT /api/v1/users/{username}` | `tests/api/users/username.put.spec.ts` |
| `DELETE /api/v1/users/{username}` | `tests/api/users/username.delete.spec.ts` |
| `GET /api/v1/products/{id}` | `tests/api/products/id.get.spec.ts` |
| `POST /api/v1/cart/items` | `tests/api/cart/items.post.spec.ts` |

## Difficulty Scale

| Difficulty | Meaning |
| --- | --- |
| 1 | Simple public or read-only endpoint; little setup; stable assertions. |
| 2 | Auth required or light setup; still mostly direct request/response checks. |
| 3 | Requires seeded data, ownership checks, role checks, or state cleanup. |
| 4 | Multi-step business flow or destructive operation. |
| 5 | Streaming, async, rate-limited, environment-sensitive, or external-service dependent. |

## Recommended Delivery Order

Start with these, in order. This keeps early work small and builds reusable clients before bigger flows.

| Order | Endpoint | Difficulty | Why Here |
| --- | --- | ---: | --- |
| 1 | `POST /api/v1/users/refresh` | 2 | Done. Reuses existing signin flow and validates token plumbing. |
| 2 | `POST /api/v1/users/logout` | 2 | Done. Reuses auth fixture; pairs naturally with refresh token tests. |
| 3 | `GET /api/v1/traffic/info` | 1 | Public, deterministic response. |
| 4 | `GET /api/v1/traffic/logs` | 1 | Public paginated read; keep assertions structural. |
| 5 | `GET /api/v1/products` | 2 | Authenticated read-only endpoint. |
| 6 | `GET /api/v1/products/{id}` | 2 | Authenticated read plus straightforward `404`. |
| 7 | `GET /api/v1/users/chat-system-prompt` | 2 | Authenticated current-user read. |
| 8 | `PUT /api/v1/users/chat-system-prompt` | 2 | Authenticated current-user update with simple payload. |
| 9 | `GET /api/v1/users/tool-system-prompt` | 2 | Same pattern as chat prompt. |
| 10 | `PUT /api/v1/users/tool-system-prompt` | 2 | Same pattern as chat prompt update. |
| 11 | `GET /api/v1/users` | 2 | Done. Authenticated list endpoint; backend has no admin `@PreAuthorize`. |
| 12 | `GET /api/v1/users/{username}` | 2 | Done. Authenticated lookup plus `404`. |
| 13 | `GET /api/v1/cart` | 2 | Done. Authenticated current-user state; empty cart is easy to assert. |
| 14 | `DELETE /api/v1/cart` | 2 | Done. Idempotent-looking cleanup endpoint returning `204`. |
| 15 | `GET /api/v1/users/me/email-events` | 3 | Needs email/password-reset action if asserting non-empty results. |
| 16 | `POST /api/v1/users/password/forgot` | 3 | Public, but async email side effect and `202` behavior need care. |
| 17 | `POST /api/v1/users/password/reset` | 4 | Requires acquiring a valid reset token or local outbox support. |
| 18 | `POST /api/v1/products` | 3 | Admin-only mutation; needs admin client and cleanup. |
| 19 | `PUT /api/v1/products/{id}` | 3 | Admin-only mutation; needs existing product. |
| 20 | `DELETE /api/v1/products/{id}` | 3 | Admin-only destructive operation; isolate test data. |
| 21 | `POST /api/v1/cart/items` | 3 | Needs product data and quantity validation. |
| 22 | `PUT /api/v1/cart/items/{productId}` | 3 | Needs existing cart item. |
| 23 | `DELETE /api/v1/cart/items/{productId}` | 3 | Needs existing cart item and `404` coverage. |
| 24 | `PUT /api/v1/users/{username}` | 3 | Owner/admin authorization logic plus validation. |
| 25 | `DELETE /api/v1/users/{username}` | 4 | Admin-only destructive operation. |
| 26 | `DELETE /api/v1/users/{username}/right-to-be-forgotten` | 4 | Destructive owner/admin flow; may remove cart/orders/email events. |
| 27 | `POST /api/v1/orders` | 4 | Requires cart setup and address payload. |
| 28 | `GET /api/v1/orders` | 3 | Needs created or seeded orders; pagination/status filters. |
| 29 | `GET /api/v1/orders/{id}` | 3 | Ownership/admin behavior plus `404`. |
| 30 | `POST /api/v1/orders/{id}/cancel` | 4 | Status-dependent business rules. |
| 31 | `GET /api/v1/orders/admin` | 3 | Admin-only list and client `403`. |
| 32 | `PUT /api/v1/orders/{id}/status` | 4 | Admin-only status transitions and invalid transition checks. |
| 33 | `POST /api/v1/email` | 4 | Authenticated async side effect and rate limiting. |
| 34 | `POST /api/v1/qr/create` | 3 | Binary PNG response; rate limiting can be separate. |
| 35 | `GET /api/v1/traffic/logs/{correlationId}` | 3 | Needs known correlation id or controlled log creation. |
| 36 | `GET /api/v1/ollama/chat/tools/definitions` | 2 | Authenticated read-only schema endpoint. |
| 37 | `POST /api/v1/ollama/generate` | 5 | Streaming and Ollama availability. |
| 38 | `POST /api/v1/ollama/chat` | 5 | Streaming and model availability. |
| 39 | `POST /api/v1/ollama/chat/tools` | 5 | Streaming plus function-calling behavior. |

## Backend-Informed Notes

Security comes from `WebSecurityConfig`. Public endpoints include signin, signup, refresh, password reset, traffic endpoints, docs, and local email outbox endpoints. All other documented endpoints require bearer authentication.

Role checks are mostly method-level:

| Endpoint Group | Backend Behavior |
| --- | --- |
| Product mutations | `POST`, `PUT`, and `DELETE /api/v1/products...` require `ROLE_ADMIN`. |
| User delete | `DELETE /api/v1/users/{username}` requires `ROLE_ADMIN`. |
| User edit | `PUT /api/v1/users/{username}` allows admin or the same username. |
| Right to be forgotten | Allows admin or the same username. |
| Order admin list/status | `GET /api/v1/orders/admin` and `PUT /api/v1/orders/{id}/status` require `ROLE_ADMIN`. |
| Traffic endpoints | Public according to backend security config. Keep tests structural and avoid brittle assumptions about logged traffic volume. |
| Ollama endpoints | Bearer auth plus streaming/external model dependency. Keep late in the plan. |

Important implementation detail: some user endpoints combine existence checks inside `@PreAuthorize`, for example `PUT /api/v1/users/{username}` and `DELETE /api/v1/users/{username}/right-to-be-forgotten`. If a user does not exist, Spring Security may return `403` before controller logic can produce the documented `404`. Verify against the live app before locking expected status codes.

## Exploratory Notes

Checked the next eight endpoints against the live app on 2026-05-23 before adding tests:

| Endpoint | Observed Behavior | Test Impact |
| --- | --- | --- |
| `GET /api/v1/traffic/info` | Public `200` with stable websocket endpoint/topic/description fields. | Safe to assert exact deterministic response. |
| `GET /api/v1/traffic/logs` | Public `200`; returns latest traffic entries including large request/response header/body payloads. Filtering by `page`, `size`, `method`, `status`, and `pathContains` works. | Keep assertions structural and avoid log volume/order brittleness beyond requested page size and matching filters. |
| `GET /api/v1/products` | Unauthenticated requests return `401`; authenticated client gets seeded product array. | Assert `401` and product item shape, not total catalog size. |
| `GET /api/v1/products/{id}` | Existing seeded id returns `200`; unknown high id returns `404` with `Product not found`; unauthenticated existing id returns `401`. | Use first id from authenticated product list for `200`; use high id for `404`. |
| `GET /api/v1/users/chat-system-prompt` | Requires auth; new users receive a non-empty default prompt. | Assert response has `chatSystemPrompt` string, not exact default copy. |
| `PUT /api/v1/users/chat-system-prompt` | Valid prompt persists. Over 5000 chars returns `400`, but OpenAPI only documents `200`/`401`. A wrong-field body returns `200` and stores `null`. | Cover valid update and `401`; consider `400` length test as backend-observed behavior. Avoid wrong-field test unless documenting current bug/quirk. |
| `GET /api/v1/users/tool-system-prompt` | Requires auth; new users receive a non-empty default prompt. | Assert response has `toolSystemPrompt` string, not exact default copy. |
| `PUT /api/v1/users/tool-system-prompt` | Valid prompt persists. Over 5000 chars returns `400`, but OpenAPI only documents `200`/`401`. A wrong-field body returns `200` and stores `null`. | Cover valid update and `401`; consider `400` length test as backend-observed behavior. Avoid wrong-field test unless documenting current bug/quirk. |
| `GET /api/v1/users` | Authenticated users receive `200` with an array of user DTOs. Fresh generated users appear in the list while their test is running. Unauthenticated requests return `401` with `Unauthorized`. | Assert array shape and presence of the generated user, not total list size or ordering. |
| `GET /api/v1/users/{username}` | Existing generated username returns `200`; missing username returns `404` with `The user doesn't exist`; unauthenticated requests return `401`. | Assert exact generated-user fields for `200`, standard auth error for `401`, and stable missing-user message for `404`. |
| `GET /api/v1/cart` | Fresh generated users receive `200` with an empty cart: username, empty `items`, `totalPrice: 0`, `totalItems: 0`. Unauthenticated requests return `401`. | Safe to assert the complete empty-cart response for the generated user. |
| `DELETE /api/v1/cart` | Clearing a fresh empty cart returns `204`; a follow-up `GET /api/v1/cart` returns the same empty-cart shape. Unauthenticated requests return `401`. | Use the fresh generated user and verify the post-delete empty state without depending on cart item setup. |
| `POST /api/v1/qr/create` | Authenticated request with `Accept: image/png` and non-empty `text` returns `200`, `image/png`, and PNG bytes for a `400 x 400`, 1-bit grayscale image. Blank `text` with `Accept: image/png` returns `400` JSON `{ "text": "Text is required" }`. Unauthenticated request returns `401` JSON `{ "message": "Unauthorized" }`. With `Accept: application/json`, the authenticated blank-text request returned `401` instead of the validation `400`, so QR tests should use the endpoint's documented produced media type. | Assert PNG content type, PNG signature/dimensions structurally, validation message for blank text, and unauthorized message. Do not cover rate limiting in the first regression test because the default capacity is 60 per user per 15 minutes. |

## Endpoint Matrix

| Area | Endpoint | Auth | Role | Difficulty | Status | First Useful Coverage |
| --- | --- | --- | --- | ---: | --- | --- |
| Auth | `POST /api/v1/users/signup` | Public | n/a | 2 | Done | `200`, `400`/validation, duplicate user if supported. |
| Auth | `POST /api/v1/users/signin` | Public | n/a | 2 | Done | `200`, invalid credentials, validation. |
| Auth | `POST /api/v1/users/refresh` | Public | n/a | 2 | Done | `200`, `400`, invalid/reused refresh token. |
| Auth | `POST /api/v1/users/logout` | Bearer | Any | 2 | Done | `200`, `401`, refresh token no longer usable. |
| Users | `GET /api/v1/users/me` | Bearer | Any | 2 | Done | `200`, `401`. |
| Users | `GET /api/v1/users` | Bearer | Any | 2 | Done | `200`, `401`, response array shape. |
| Users | `GET /api/v1/users/{username}` | Bearer | Any | 2 | Done | `200`, `401`, `404`. |
| Users | `PUT /api/v1/users/{username}` | Bearer | Owner/Admin | 3 | Not started | `200`, `400`, `401`, `403`, verified missing-user behavior. |
| Users | `DELETE /api/v1/users/{username}` | Bearer | Admin | 4 | Not started | `204`, `401`, `403`, `404`. |
| Users | `DELETE /api/v1/users/{username}/right-to-be-forgotten` | Bearer | Owner/Admin | 4 | Not started | `204`, `401`, `403`, verified missing-user behavior. |
| Prompts | `GET /api/v1/users/chat-system-prompt` | Bearer | Any | 2 | Done | `200`, `401`, response field. |
| Prompts | `PUT /api/v1/users/chat-system-prompt` | Bearer | Any | 2 | Done | `200`, `400`, `401`, persisted value. |
| Prompts | `GET /api/v1/users/tool-system-prompt` | Bearer | Any | 2 | Done | `200`, `401`, response field. |
| Prompts | `PUT /api/v1/users/tool-system-prompt` | Bearer | Any | 2 | Done | `200`, `400`, `401`, persisted value. |
| Password | `POST /api/v1/users/password/forgot` | Public | n/a | 3 | Not started | `202`, validation, no user enumeration. |
| Password | `POST /api/v1/users/password/reset` | Public | n/a | 4 | Not started | `200`, invalid token, password mismatch/validation. |
| Products | `GET /api/v1/products` | Bearer | Any | 2 | Done | `200`, `401`, array shape. |
| Products | `GET /api/v1/products/{id}` | Bearer | Any | 2 | Done | `200`, `401`, `404`. |
| Products | `POST /api/v1/products` | Bearer | Admin | 3 | Not started | `201`, `400`, `401`, `403`. |
| Products | `PUT /api/v1/products/{id}` | Bearer | Admin | 3 | Not started | `200`, `400`, `401`, `403`, `404`. |
| Products | `DELETE /api/v1/products/{id}` | Bearer | Admin | 3 | Not started | `204`, `401`, `403`, `404`. |
| Cart | `GET /api/v1/cart` | Bearer | Any | 2 | Done | `200`, `401`, empty cart shape. |
| Cart | `DELETE /api/v1/cart` | Bearer | Any | 2 | Done | `204`, `401`, post-delete empty state. |
| Cart | `POST /api/v1/cart/items` | Bearer | Any | 3 | Not started | `200`, `400`, `401`, `404`. |
| Cart | `PUT /api/v1/cart/items/{productId}` | Bearer | Any | 3 | Not started | `200`, `400`, `401`, `404`. |
| Cart | `DELETE /api/v1/cart/items/{productId}` | Bearer | Any | 3 | Not started | `200`, `401`, `404`. |
| Orders | `POST /api/v1/orders` | Bearer | Any | 4 | Not started | `201`, `400`, `401`. |
| Orders | `GET /api/v1/orders` | Bearer | Any | 3 | Not started | `200`, `401`, pagination/status filter shape. |
| Orders | `GET /api/v1/orders/{id}` | Bearer | Owner/Admin | 3 | Not started | `200`, `401`, `404`, ownership behavior. |
| Orders | `POST /api/v1/orders/{id}/cancel` | Bearer | Owner/Admin | 4 | Not started | `200`, `400`, `401`, `404`. |
| Orders | `GET /api/v1/orders/admin` | Bearer | Admin | 3 | Not started | `200`, `401`, `403`. |
| Orders | `PUT /api/v1/orders/{id}/status` | Bearer | Admin | 4 | Not started | `200`, `400`, `401`, `403`, `404`. |
| Email | `POST /api/v1/email` | Bearer | Any | 4 | Not started | `200`, `400`, `401`; side effect only if stable. |
| Email | `GET /api/v1/users/me/email-events` | Bearer | Any | 3 | Not started | `200`, `401`, events isolated to current user. |
| QR | `POST /api/v1/qr/create` | Bearer | Any | 3 | Done | `200` with `image/png`, `400`, `401`. |
| Traffic | `GET /api/v1/traffic/info` | Public | n/a | 1 | Done | `200`, stable fields. |
| Traffic | `GET /api/v1/traffic/logs` | Public | n/a | 1 | Done | `200`, pagination fields. |
| Traffic | `GET /api/v1/traffic/logs/{correlationId}` | Public | n/a | 3 | Not started | `200` with known id or `404` with unknown id. |
| Ollama | `GET /api/v1/ollama/chat/tools/definitions` | Bearer | Any | 2 | Not started | `200`, `401`, schema shape. |
| Ollama | `POST /api/v1/ollama/generate` | Bearer | Any | 5 | Not started | `200` stream, `400`, `401`, `404` model. |
| Ollama | `POST /api/v1/ollama/chat` | Bearer | Any | 5 | Not started | `200` stream, `400`, `401`, `404` model. |
| Ollama | `POST /api/v1/ollama/chat/tools` | Bearer | Any | 5 | Not started | `200` stream, `400`, `401`, tool behavior. |

## Suggested Client/Fixture Growth

Add clients only when the next endpoint needs them:

| Step | Add |
| --- | --- |
| Auth continuation | Refresh/logout methods in `auth-client.ts`. |
| Read-only endpoints | `products-client.ts`, `traffic-client.ts`, prompt methods in `users-client.ts`. |
| Role checks | Admin auth fixture/client setup. |
| Stateful commerce | `cart-client.ts` added for `GET`/`DELETE /api/v1/cart`; later add item helpers, `orders-client.ts`, and product data builder when mutation flows need them. |
| Side effects | Email helpers, local outbox helper if the running profile exposes it. |
| Advanced | Streaming helper for SSE/Ollama assertions. |

## Definition of Done

An endpoint is done when:

- A dedicated spec file exists for that operation.
- HTTP clients are initialized in setup.
- Tests follow `given` / `when` / `then`.
- Response-code order is ascending inside the file.
- Happy path and the main negative path are covered.
- `401` is covered for protected endpoints.
- `403` is covered for role/ownership restrictions.
- Status code and key response body/content are asserted.
- Newly added tests pass on their own.
- The full `l10` suite passes after the new tests pass.

## Practical Next Step

Continue with the next uncovered endpoint in the recommended order:

1. `GET /api/v1/users/me/email-events`
2. `POST /api/v1/users/password/forgot`
3. `POST /api/v1/users/password/reset`
4. `POST /api/v1/products`

Completed in this pass:

- Added `l10/tests/api/users/users.get.spec.ts`.
- Added `l10/tests/api/users/username.get.spec.ts`.
- Added `l10/tests/api/cart/cart.get.spec.ts`.
- Added `l10/tests/api/cart/cart.delete.spec.ts`.
- Added `l10/httpclients/cart-client.ts` and `l10/types/cart.ts`.
- Extended `l10/httpclients/users-client.ts` with users list/detail methods.
- Added `l10/tests/api/qr/create.post.spec.ts`.
- Added `l10/httpclients/qr-client.ts` and `l10/types/qr.ts`.

Validation on 2026-05-23:

- `npm test -- tests/api/users/users.get.spec.ts tests/api/users/username.get.spec.ts tests/api/cart/cart.get.spec.ts tests/api/cart/cart.delete.spec.ts` passed, 9 tests.
- `npm test` passed, 45 tests.
- `npm test -- tests/api/qr/create.post.spec.ts` passed, 3 tests.
- `npm test` passed, 48 tests.
