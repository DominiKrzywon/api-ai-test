# API Test Plan

This is the working plan for `l11`. Keep it short and action-oriented.
Historical notes live in `api-test-plan-history.md`.

## Baseline

Current `l11` coverage already includes:

- Auth: signup, signin, refresh, logout.
- Users: me, users list, user detail.
- Prompts: chat prompt get/update, tool prompt get/update.
- Products: list, detail.
- Cart: get, clear.
- QR: create PNG, blank-text validation, unauthenticated rejection.
- Traffic: info, paginated logs.
- OpenAPI: docs and Swagger UI smoke checks.

Before adding new coverage, run:

```bash
npm test
```

## How To Split The Work

Use two main threads.

### Thread A: Non-Admin

Can start now with the existing `authenticatedUser` fixture.

Do next:

1. `GET /api/v1/users/me/email-events`
2. `GET /api/v1/ollama/chat/tools/definitions`
3. `GET /api/v1/traffic/logs/{correlationId}`
4. Explore `POST /api/v1/users/password/forgot`
5. Explore `POST /api/v1/users/password/reset`
6. Spike an Ollama streaming helper for `generate`, `chat`, and `chat/tools`

Wait on cart/order mutations until product test data is decided.

### Thread B: Admin

Can start once admin login is verified for the active backend profile.

Do next:

1. Verify admin sign-in.
2. Add admin auth fixture/client.
3. `POST /api/v1/products`
4. `PUT /api/v1/products/{id}`
5. `DELETE /api/v1/products/{id}`
6. Decide product test data strategy for Thread A.

Then continue:

1. `PUT /api/v1/users/{username}` owner/admin/forbidden cases.
2. `DELETE /api/v1/users/{username}`.
3. `GET /api/v1/orders/admin`.
4. `PUT /api/v1/orders/{id}/status`.

## Blocked Until

| Work | Blocker |
| --- | --- |
| Admin product/user/order tests | Admin fixture/client. |
| Cart item tests | Stable product test data. |
| Order tests | Product data plus cart item setup. |
| Order detail/cancel/admin tests | Created-order helper. |
| Password reset assertions | Reset token or local outbox visibility. |
| Email-event assertions | Async email/event polling helper. |
| Ollama streaming tests | Streaming response collector and mock availability check. |
| Traffic correlation lookup | Controlled request with unique `X-Client-Session-Id`. |

## Shared Decisions

Decide these early:

- Product data: prefer disposable admin-created products with cleanup. If that is not reliable, use seeded products read-only.
- Cleanup: generated names only; never delete seeded users/products.
- Email/password reset: use exposed local token, local outbox, or email-event polling only after live verification.
- Ollama: mock accepts deterministic prompts; model `404` behavior is Needs verification.
- Traffic: find correlation ids by generating a controlled request, then polling `/traffic/logs`.

## Delivery Order

1. Confirm baseline: `npm test`.
2. Thread A and Thread B start in parallel.
3. Thread B unblocks product data.
4. Thread A picks up cart item tests.
5. Cart setup unblocks order creation.
6. Created orders unblock order detail, cancel, admin list, and status tests.
7. Finish high-risk work: password reset, email side effects, traffic correlation, Ollama streaming/tool-calling.
8. Run narrow new tests, then full `npm test`.

## Test Rules

- One spec file per endpoint operation.
- Same URL with different HTTP methods means separate files.
- Initialize HTTP clients in `test.beforeEach`.
- Use `// given`, `// when`, `// then`.
- Order tests by response code ascending: `200`, `201`, `202`, `204`, then `400`, `401`, `403`, `404`, `409`, `422`, `429`.
- Check `api-docs.json`, backend code, and live behavior when unsure.
- Run new tests first, then the full suite.

## Backend Facts To Remember

- Public: signin, signup, refresh, password reset, traffic, docs, local email outbox.
- Everything else requires bearer auth.
- Product create/update/delete require `ROLE_ADMIN`.
- User delete requires `ROLE_ADMIN`.
- User edit allows admin or the same username.
- Right-to-be-forgotten allows admin or the same username.
- Admin order list/status require `ROLE_ADMIN`.
- Orders are created from the current cart and clear the cart after success.
- Order cancellation is allowed only from `PENDING` or `PAID`.
- QR returns `image/png`; use `Accept: image/png` for validation tests.
- Backend Ollama endpoints return `text/event-stream`; the mock streams deterministic NDJSON.

## Dependency Map

```mermaid
flowchart TD
  baseline[Baseline suite]
  auth[Authenticated user fixture]
  admin[Admin fixture]
  product[Product test data]
  cart[Cart item setup]
  order[Created order]
  email[Email/outbox visibility]
  stream[Streaming helper]
  traffic[Controlled traffic request]

  baseline --> auth
  baseline --> admin
  admin --> product
  product --> cart
  cart --> order
  order --> orderAdmin[Order detail/cancel/admin/status]
  email --> password[Password reset and email-event tests]
  stream --> ollama[Ollama streaming/tool tests]
  traffic --> correlation[Traffic correlation lookup]
```
