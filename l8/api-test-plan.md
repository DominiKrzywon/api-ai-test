# API Test Plan

This plan is based on `api-docs.json` and a quick backend code review in
`../test-secure-backend`. Its main purpose is to keep the API suite easy to
grow, easy to review, and ordered so the simplest endpoints come first.

## Current Baseline

Already covered in `l8/tests/api`:

| Endpoint | Auth | Status | Notes |
| --- | --- | --- | --- |
| `POST /api/v1/users/signup` | Public | Done | Public registration flow. |
| `POST /api/v1/users/signin` | Public | Done | Produces access and refresh tokens. |
| `POST /api/v1/users/refresh` | Public | Done | Rotates refresh tokens and rejects invalid/reused tokens. |
| `POST /api/v1/users/logout` | Bearer | Done | Invalidates the authenticated user's refresh tokens. |
| `GET /api/v1/users/me` | Bearer | Done | Confirms authenticated fixture/client setup. |
| Traffic info/logs reads | Public | Done | Covers stable info, structural pagination, and invalid pagination. |
| Product list/single reads | Bearer | Done | Covers response structure, `401`, and missing product `404`. |
| Chat/tool prompt reads and updates | Bearer | Done | Covers persistence, validation, and `401`. |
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
| 3 | `GET /api/v1/traffic/info` | 1 | Done. Public, deterministic response. |
| 4 | `GET /api/v1/traffic/logs` | 1 | Done. Public paginated read with structural assertions and invalid pagination coverage. |
| 5 | `GET /api/v1/products` | 2 | Done. Authenticated read-only endpoint with `401`. |
| 6 | `GET /api/v1/products/{id}` | 2 | Done. Authenticated read plus `401` and `404`. |
| 7 | `GET /api/v1/users/chat-system-prompt` | 2 | Done. Authenticated current-user read with `401`. |
| 8 | `PUT /api/v1/users/chat-system-prompt` | 2 | Done. Update/persistence plus `400` and `401`. |
| 9 | `GET /api/v1/users/tool-system-prompt` | 2 | Done. Authenticated current-user read with `401`. |
| 10 | `PUT /api/v1/users/tool-system-prompt` | 2 | Done. Update/persistence plus `400` and `401`. |
| 11 | `GET /api/v1/users` | 2 | Authenticated list endpoint; backend has no admin `@PreAuthorize`. |
| 12 | `GET /api/v1/users/{username}` | 2 | Authenticated lookup plus `404`. |
| 13 | `GET /api/v1/cart` | 2 | Authenticated current-user state; empty cart is easy to assert. |
| 14 | `DELETE /api/v1/cart` | 2 | Idempotent-looking cleanup endpoint returning `204`. |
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

## Exploratory Results - 2026-08-24

The eight operations planned for the traffic, product-read, and prompt batch were
checked with `curl` against `https://awesome.byst.re`. A temporary client was
created (`201`), authenticated (`200`), and removed with the right-to-be-forgotten
endpoint after the checks (`204`). These results were used to implement the
regression coverage recorded below.

The repository-level `../api-docs.json` is older than the current live
`/v3/api-docs` contract for all eight operations. Use the live contract as the
source of truth when implementing this batch. Notable contract changes are:

- `GET /api/v1/traffic/info` now documents the optional
  `X-Client-Session-Id` header.
- `GET /api/v1/traffic/logs` now documents `400` and the optional
  `X-Client-Session-Id` header.
- `GET /api/v1/products` now documents `404` in addition to `200` and `401`.
- `GET /api/v1/products/{id}` now documents `400` in addition to `200`, `401`,
  and `404`.
- Both prompt `PUT` operations now document `400` in addition to `200` and
  `401`.

Observed live behavior:

| Endpoint / Case | Status | Stable Assertions / Notes |
| --- | ---: | --- |
| `GET /api/v1/traffic/info` | `200` | Exact stable fields: `webSocketEndpoint=/api/v1/ws-traffic`, `topic=/topic/traffic`, plus the documented description. |
| `GET /api/v1/traffic/logs?page=0&size=2` | `200` | Page fields are `content`, `pageNumber`, `pageSize`, `totalElements`, and `totalPages`; log contents and totals are dynamic. |
| `GET /api/v1/traffic/logs?page=-1&size=0` | `400` | Actual body was `{ "error": "Page index must not be less than zero" }`. Live OpenAPI currently describes this response with the page DTO, so do not assert that documented error schema. |
| `GET /api/v1/products` with JWT | `200` | Non-empty array (8 seeded products observed); each item had `id`, `name`, `description`, `price`, `stockQuantity`, `category`, `imageUrl`, `createdAt`, and `updatedAt`. |
| `GET /api/v1/products/{id}` with an existing id | `200` | Returned the requested id and the same product fields as the list. |
| `GET /api/v1/products/9223372036854775807` | `404` | Exact body field observed: `message=Product not found`. |
| `GET /api/v1/users/chat-system-prompt` with JWT | `200` | Body field is `chatSystemPrompt`; its value is user-specific and should be asserted structurally. |
| `PUT /api/v1/users/chat-system-prompt` with a valid body | `200` | Response returned the submitted `chatSystemPrompt` and the value persisted. |
| Chat prompt longer than 5000 characters | `400` | Exact field error: `chatSystemPrompt=Chat system prompt must be at most 5000 characters`. |
| `GET /api/v1/users/tool-system-prompt` with JWT | `200` | Body field is `toolSystemPrompt`; its value is user-specific and should be asserted structurally. |
| `PUT /api/v1/users/tool-system-prompt` with a valid body | `200` | Response returned the submitted `toolSystemPrompt` and the value persisted. |
| Tool prompt longer than 5000 characters | `400` | Exact field error: `toolSystemPrompt=Tool system prompt must be at most 5000 characters`. |
| Any of the six protected operations without JWT | `401` | Exact body observed: `{ "message": "Unauthorized" }`. |

The live OpenAPI response schemas for several error statuses reuse success DTOs
(for example prompt `400`/`401` and product `400`/`401`), while the live API
returns error objects. Base negative assertions on the observed bodies above,
not those generated response schemas.

## Implementation and Validation - 2026-08-24

Added:

- `httpclients/traffic-client.ts` and `types/traffic.ts`.
- `httpclients/products-client.ts` and `types/products.ts`.
- Prompt operations and prompt DTO/error types in the existing users client and
  users types.
- Eight dedicated operation specs under `tests/api/traffic`,
  `tests/api/products`, and `tests/api/users`.

Validation commands:

- The first focused run could not start because local dependencies were absent
  (`Cannot find module 'dotenv'`). `npm ci` then completed successfully with no
  reported vulnerabilities.
- Focused command covering the eight new spec files: `18 passed`.
- Full `l8` command, `npm test`: `37 passed`.

## Endpoint Matrix

| Area | Endpoint | Auth | Role | Difficulty | Status | First Useful Coverage |
| --- | --- | --- | --- | ---: | --- | --- |
| Auth | `POST /api/v1/users/signup` | Public | n/a | 2 | Done | `201`, `400`/validation, duplicate user if supported. |
| Auth | `POST /api/v1/users/signin` | Public | n/a | 2 | Done | `200`, invalid credentials, validation. |
| Auth | `POST /api/v1/users/refresh` | Public | n/a | 2 | Done | `200`, `400`, invalid/reused refresh token. |
| Auth | `POST /api/v1/users/logout` | Bearer | Any | 2 | Done | `200`, `401`, refresh token no longer usable. |
| Users | `GET /api/v1/users/me` | Bearer | Any | 2 | Done | `200`, `401`. |
| Users | `GET /api/v1/users` | Bearer | Any | 2 | Not started | `200`, `401`, response array shape. |
| Users | `GET /api/v1/users/{username}` | Bearer | Any | 2 | Not started | `200`, `401`, `404`. |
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
| Cart | `GET /api/v1/cart` | Bearer | Any | 2 | Not started | `200`, `401`, empty cart shape. |
| Cart | `DELETE /api/v1/cart` | Bearer | Any | 2 | Not started | `204`, `401`. |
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
| QR | `POST /api/v1/qr/create` | Bearer | Any | 3 | Not started | `200` with `image/png`, `400`, `401`. |
| Traffic | `GET /api/v1/traffic/info` | Public | n/a | 1 | Done | `200`, stable fields. |
| Traffic | `GET /api/v1/traffic/logs` | Public | n/a | 1 | Done | `200`, `400`, structural pagination fields. |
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
| Stateful commerce | `cart-client.ts`, `orders-client.ts`, product data builder. |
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
- The full `l8` suite passes after the new tests pass.

## Practical Next Step

Implement the next batch in this exact order:

1. `GET /api/v1/users`
2. `GET /api/v1/users/{username}`
3. `GET /api/v1/cart`
4. `DELETE /api/v1/cart`

This continues with authenticated reads and current-user state before the suite
moves into product mutations and multi-step cart/order flows.
