# API Test Plan

This is the working plan for the root Playwright API suite, promoted from `l12`.
Historical notes live in `api-test-plan-history.md`.

## E-commerce coverage audit

Compared the existing specs, the repository snapshot, and live OpenAPI on both
course and staging on 2026-11-29. The live contract adds operations absent from
the snapshot.

| Area | Coverage at baseline | Coverage added |
| --- | --- | --- |
| Catalog | Five CRUD operations across the two projects | In-stock search, review lifecycle, moderation and publication, CSV export, import and dry run |
| Cart | Get and clear an empty cart | Clear a populated cart, add/update/remove items, VAT preview, apply/remove coupon, gift card and points |
| Client orders | Checkout, own list/detail and cancellation on staging | Empty cart, idempotent checkout, filtered and isolated history, rejection of cancellation after shipment |
| Admin orders | List and status change | Filtered pagination, detail and cancellation of client orders, terminal status validation and reservation expiry with stock restoration |

The current matrix covers 16 catalog and review, 12 cart, and 7 order
operations. The course project uses an in-stock catalog product for search,
cart items and VAT. Staging uses disposable products and clients for checkout,
stock reservation, reviews and successful cart benefit scenarios. Tests send
client tokens for client operations even when staging provides the fixtures.
Coupon and gift-card administration used by cart fixtures is setup and cleanup.

The repository snapshot contains 16 of these operations under the cart,
products and orders paths. The live comparison also includes the admin
catalog, review moderation and reservation expiry paths.

Verification on 2026-11-29: live OpenAPI matched 35/35 spec descriptions on each
environment. The focused cart and order suites passed 24/24 and 21/21. Two
catalog tests failed during review fixture setup while the focused runs were
running concurrently. Both passed on an isolated rerun. The subsequent full
L12 run passed 135/135 with two workers in 3.2 minutes. The Windows runner
returned `spawn EPERM` with subprocess workers, so these runs used a temporary
worker-thread adapter.

After moving the suite to the repository root, Playwright discovered 135 tests
in 65 files and the full run passed 135/135 with the same temporary adapter.

## Baseline

Current coverage already includes:

- Auth: signup, signin, refresh, logout.
- Users: me, users list, user detail, owner profile update and invalid-email rejection.
- Prompts: chat prompt get/update, tool prompt get/update.
- E-commerce: see the coverage audit above.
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

Use Playwright project `api` and the existing `authenticatedUser` fixture.
The default environment is `https://awesome.byst.re`.

Do next:

1. `GET /api/v1/users/me/email-events`
2. `GET /api/v1/traffic/logs/{correlationId}`
3. Explore `POST /api/v1/users/password/forgot`
4. Explore `POST /api/v1/users/password/reset`

### Thread B: Admin

Use Playwright project `admin` and the test-scoped `adminToken` fixture.
The default environment is the daily-reset staging instance at `https://aitesters.byst.re`.
Live discovery confirmed two concurrent sign-ins returned `200` with `ROLE_ADMIN`,
and both access tokens could read the paginated admin order list.

Implemented:

1. `GET /api/v1/orders/admin` returns a page of orders (`200`).
2. `POST /api/v1/products` creates a uniquely named product (`201`), verifies it
   by ID (`200`), and deletes it during cleanup (`204`).
3. `PUT /api/v1/products/{id}` updates a disposable product (`200`) and verifies
   the persisted changes with a GET (`200`). A client update receives `403`.
4. `DELETE /api/v1/products/{id}` returns `204` with an empty body. A subsequent
   GET and repeated DELETE return `404`. Product creation also validates name and price (`400`).
5. `PUT /api/v1/users/{username}` persists an administrator edit to a Faker-generated client
   (`200`), rejects an occupied email while preserving the target's login, email, and names
   (`400`), rejects an edit from a different client (`403`), and returns `404`
   when an administrator edits a missing user.
6. `DELETE /api/v1/users/{username}` returns an empty `204` and GET returns `404`.
   A client calling the admin deletion endpoint receives `403`.
7. A client can create an order from a cart (`201`), read its list and detail
   (`200`), and cancel it (`200`). Checkout clears the cart and cancellation
   remains visible in order history. Order detail returns `404` for a missing
   ID with a valid client token and `401` without authentication. Both
   statuses were confirmed on the course API and staging on 2026-11-29.
8. `PUT /api/v1/orders/{id}/status` persists an admin update (`200`) and rejects
   the client who owns the order (`403`).

Checkout runs on staging with a disposable product and a client generated with
Faker. The product is created first so user cleanup can remove dependent orders
before the product fixture deletes the product. The client token is used for
cart, checkout, order reads and cancellation.

Verification on 2026-11-29: 19 focused tests and all 87 L12 tests passed
against the course and staging APIs. The Windows runner returned `spawn EPERM`
with subprocess workers, so verification used a temporary worker-thread adapter.

Staging curl verification on 2026-11-29 confirmed `200` for a valid admin
edit, `400` with `Email is already in use` for an occupied email, and `404`
with `The user doesn't exist` for a missing username. The follow-up GET
returned the original email. Both accounts were deleted with `204`.
The regression spec uses the existing disposable-user fixtures, which
clean up both accounts even when an assertion fails.

Validation from `l12`: the focused admin PUT spec passed all 4 tests and
`npm run test:admin` passed all 19 tests. After restoring the course client
configuration and aligning the signin assertions with it, the signin spec
passed all 3 tests and full `npm test` passed all 89 tests.

## Blocked Until

| Work | Blocker |
| --- | --- |
| Password reset assertions | Reset token or local outbox visibility. |
| Email-event assertions | Async email/event polling helper. |
| Traffic correlation lookup | Controlled request with unique `X-Client-Session-Id`. |

## Shared Decisions

Decide these early:

- Product data: staging cases create disposable products and clean them up by ID. Course cart tests select a product with at least two in-stock units per test.
- Cleanup: generated names only; never delete seeded users/products.
- Email/password reset: use exposed local token, local outbox, or email-event polling only after live verification.
- Ollama: mock accepts deterministic prompts; model `404` behavior is Needs verification.
- Traffic: find correlation ids by generating a controlled request, then polling `/traffic/logs`.

## Delivery Order

1. Confirm baseline: `npm test`.
2. Thread A and Thread B start in parallel.
3. Finish password reset, email side effects and traffic correlation coverage.
4. Run narrow new tests, then full `npm test`.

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

## Ollama Streaming Notes

Explored against `https://awesome.byst.re` on 2026-05-23 with generated users and cleanup:

- `GET /api/v1/ollama/chat/tools/definitions`: `200 application/json`, returns `get_product_snapshot` and `list_products`; unauthenticated coverage added.
- `POST /api/v1/ollama/generate`: `200 text/event-stream`; each token is emitted as an SSE `data:` JSON object, with `response` carrying token text and `done=false` until the terminal chunk.
- `POST /api/v1/ollama/chat`: `200 text/event-stream`; each token is emitted in `message.content` on an assistant message.
- `POST /api/v1/ollama/chat/tools`: `200 text/event-stream`; can emit assistant `tool_calls`, backend executes supported tools, then continues the streamed answer. Sample tool call requested `list_products` with dynamic tool call id.
- Curl commands used `Accept: text/event-stream`, bearer auth, and deterministic mock prompts. Regression coverage now uses the local SSE collector helper.

Second exploration pass on 2026-05-23:

- `GET /api/v1/ollama/chat/tools/definitions`: `200 application/json`, no-store cache headers, stable tool names `get_product_snapshot` and `list_products`; `401 application/json;charset=UTF-8` with `{ "message": "Unauthorized" }` without JWT.
- `POST /api/v1/ollama/generate`: prompt `Provide a motivational quote` returns `200 text/event-stream`, 16 SSE JSON events, one terminal `done=true`; aggregate response starts `Keep shipping mock services` and ends `momentum beats perfection.`.
- `POST /api/v1/ollama/generate`: blank `model` and `prompt` returns `400 application/json` with `{ "model": "must not be blank", "prompt": "must not be blank" }`; malformed JSON returns `400` with `status`, `message`, `timestamp`.
- `POST /api/v1/ollama/generate`: no JWT returns `401`; model `missing-model-for-test` currently returns `200 text/event-stream` in the controlled mock, not documented `404`.
- `POST /api/v1/ollama/chat`: prompt `Give me a quick status update on the Ollama mock` returns `200 text/event-stream`, one terminal `done=true`; aggregate content is deterministic and, as verified on 2026-07-14, identifies `qwen3.5:2b` as the default model.
- `POST /api/v1/ollama/chat`: empty `messages` returns `400 application/json` with `{ "messages": "At least one message is required" }`; blank message content returns field path `messages[0].contentOrThinkingOrToolCallPresent`; no JWT returns `401`.
- `POST /api/v1/ollama/chat`: model `missing-model-for-test` currently returns `200 text/event-stream` in the controlled mock, not documented `404`.
- `POST /api/v1/ollama/chat/tools`: prompt `What Beauty products do we have available?` returns `200 text/event-stream`, 47 SSE JSON events, two `done=true` chunks across backend tool loop; first assistant event contains dynamic `toolcall-*` id and `list_products` arguments `{ category: "beauty", inStockOnly: true, limit: 25 }`; stream includes a backend `role=tool`, `tool_name=list_products` message and deterministic final assistant content.
- `POST /api/v1/ollama/chat/tools`: empty or missing `tools` returns `400 application/json` with `{ "error": "At least one tool definition is required" }`; no JWT returns `401`.

Third exploration pass on 2026-08-25 against `https://awesome.byst.re`:

- PowerShell must pass JSON to `curl.exe` through stdin with `--data-binary '@-'`; passing JSON directly as a native command argument can strip its quotes and cause a misleading `401` during signin.
- `GET /api/v1/ollama/chat/tools/definitions`: `200 application/json`, tools `get_product_snapshot` and `list_products`.
- `POST /api/v1/ollama/generate`: `200 text/event-stream`, 16 SSE events, one `done=true`, and the last event is terminal.
- `POST /api/v1/ollama/chat`: `200 text/event-stream`, 54 SSE events, one `done=true`, and the last event is terminal.
- `POST /api/v1/ollama/chat/tools`: `200 text/event-stream`, 47 SSE events, two `done=true` events across the tool loop, and the last event is terminal.
- Spring emits one pretty-printed JSON payload across multiple `data:` lines. Event boundaries are blank lines, not individual `data:` lines.

## Ollama Implementation Status

Implemented on 2026-05-23.

1. Added `types/ollama.ts`.
   - Define request/response DTOs for generate, chat messages, chat responses, tool definitions, and tool calls.
   - Model dynamic fields structurally: `created_at`, tool call `id`, timestamps, and optional `thinking`.

2. Added `httpclients/ollama-client.ts`.
   - Initialize in each spec `test.beforeEach`, matching existing l12 client pattern.
   - Methods: `getToolDefinitions`, `getToolDefinitionsWithoutAuth`, `generateText`, `generateTextWithoutAuth`, `chat`, `chatWithoutAuth`, `chatWithTools`, `chatWithToolsWithoutAuth`.
   - POST methods send `Accept: text/event-stream` and `Content-Type: application/json`.

3. Added focused SSE helper `support/sse.ts`.
   - Parse Spring SSE output by grouping events on blank lines, stripping each `data:` prefix, joining the JSON payload, and `JSON.parse`-ing each event.
   - Report malformed JSON with the SSE event number and payload.
   - `findDoneEvents` returns every completed model round; `findFinalDoneEvent` requires the last event to have `done=true`.
   - `tests/support/sse.spec.ts` covers multiline data, CRLF, UTF-8 buffers, ignored SSE metadata, malformed JSON, multiple tool-loop completions, and incomplete streams.

4. Added shared test support.
   - `support/assertions/http.ts`: `expectEventStreamResponse` for repeated `200 text/event-stream` + no-store checks.
   - `support/ollama-test-data.ts`: controlled mock model, prompts, expected responses, and `list_products` tool definition.

5. Added `tests/api/ollama/chat-tools-definitions.get.spec.ts`.
   - `200`: authenticated request returns JSON, no-store cache headers, exactly the two tool names, function type, and expected parameter keys.
   - `401`: unauthenticated request returns JSON no-store response with `message: Unauthorized`.

6. Added `tests/api/ollama/generate.post.spec.ts`.
   - `200`: authenticated deterministic prompt streams multiple events, `text/event-stream`, no-store cache headers, terminal `done=true`, all model fields match request model, aggregate response matches stable mock text.
   - `400`: blank model/prompt returns exact validation object.
   - `401`: unauthenticated request returns `message: Unauthorized`.
   - Do not add `404` yet: controlled mock currently returns `200` for unknown model despite OpenAPI documenting `404`.

7. Added `tests/api/ollama/chat.post.spec.ts`.
   - `200`: authenticated deterministic prompt streams multiple assistant content events, terminal `done=true`, aggregate content matches stable mock text.
   - `400`: empty messages returns exact validation object.
   - `401`: unauthenticated request returns `message: Unauthorized`.
   - Do not add `404` yet for the same controlled-mock discrepancy.

8. Added `tests/api/ollama/chat-tools.post.spec.ts`.
   - `200`: authenticated deterministic beauty prompt streams a tool call, backend tool result, and final assistant content.
   - Assert tool call structurally: dynamic `toolcall-*` id, function `list_products`, arguments `category=beauty`, `inStockOnly=true`, `limit=25`.
   - Assert backend tool message structurally: `role=tool`, `tool_name=list_products`, JSON content parseable as catalog payload.
   - `400`: empty tools returns exact `{ "error": "At least one tool definition is required" }`.
   - `401`: unauthenticated request returns `message: Unauthorized`.

9. Validation completed.
   - Added `tsconfig.json` with `types: ["node"]` so the TypeScript language service resolves the installed `@types/node` declarations used by `Buffer` in SSE and QR tests.
   - TypeScript configuration validation on 2026-08-25: targeted `tests/support/sse.spec.ts` -> 9 passed; full l12 suite -> 67 passed, with the same pre-existing signin profile mismatch as the only failure (`Dusiek Puchatek` live versus `Slawek Slaweczek` expected).
   - Installed l12 dependencies with `npm ci` because `playwright` was missing locally.
   - New tests first: `npm test -- tests/api/ollama/chat-tools-definitions.get.spec.ts tests/api/ollama/generate.post.spec.ts tests/api/ollama/chat.post.spec.ts tests/api/ollama/chat-tools.post.spec.ts` -> 11 passed.
   - Full l12 suite: `npm test` -> 59 passed.
   - After refactoring shared event-stream assertions and static Ollama mock data, reran new tests -> 11 passed; reran full suite -> 59 passed.
   - After extracting long tool-chat and tool-definition assertions behind business-named helpers, reran new tests -> 11 passed; reran full suite -> 59 passed.
   - After deploying backend `v3.7.7` on 2026-07-14, updated the deterministic chat expectation to the production `ollama-mock:1.0.5` response; targeted chat tests -> 3 passed, full l12 suite -> 59 passed.
   - On 2026-08-25, baseline full suite before the SSE helper extension -> 58 passed, 1 unrelated signin assertion failed because Live API now returns `firstName=Dusiek`, `lastName=Puchatek` instead of the expected `Slawek`, `Slaweczek`.
   - New SSE helper tests -> 9 passed.
   - Changed `generate`, `chat`, and `chat/tools` endpoint tests -> 9 passed.
   - Full suite after the SSE helper extension -> 67 passed, with the same pre-existing signin profile assertion as the only failure.
   - Extracted detailed Ollama stream, tool-call, and tool-definition assertions from specs to `support/assertions/ollama.ts`, leaving specs focused on given/when/then scenarios.
   - After assertion-helper extraction, changed Ollama endpoint tests -> 11 passed; full l12 suite -> 67 passed, with the same pre-existing signin profile assertion as the only failure.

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
