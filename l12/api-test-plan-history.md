# API Test Plan History

Historical notes moved out of `api-test-plan.md` so the active plan stays short.

## Validation History

Validation on 2026-05-23:

- `npm test -- tests/api/users/users.get.spec.ts tests/api/users/username.get.spec.ts tests/api/cart/cart.get.spec.ts tests/api/cart/cart.delete.spec.ts` passed, 9 tests.
- `npm test` passed, 45 tests.
- `npm test -- tests/api/qr/create.post.spec.ts` passed, 3 tests.
- `npm test` passed, 48 tests.

## Completed In Previous Passes

- Added `l10/tests/api/users/users.get.spec.ts`.
- Added `l10/tests/api/users/username.get.spec.ts`.
- Added `l10/tests/api/cart/cart.get.spec.ts`.
- Added `l10/tests/api/cart/cart.delete.spec.ts`.
- Added `l10/httpclients/cart-client.ts` and `l10/types/cart.ts`.
- Extended `l10/httpclients/users-client.ts` with users list/detail methods.
- Added `l10/tests/api/qr/create.post.spec.ts`.
- Added `l10/httpclients/qr-client.ts` and `l10/types/qr.ts`.

## Historical Exploratory Notes

Checked against the live app on 2026-05-23 before adding tests:

| Endpoint | Observed Behavior | Test Impact |
| --- | --- | --- |
| `GET /api/v1/traffic/info` | Public `200` with stable websocket endpoint/topic/description fields. | Safe to assert exact deterministic response. |
| `GET /api/v1/traffic/logs` | Public `200`; returns latest traffic entries. Filtering by `page`, `size`, `method`, `status`, and `pathContains` works. | Keep assertions structural and avoid log volume/order brittleness. |
| `GET /api/v1/products` | Unauthenticated requests return `401`; authenticated client gets seeded product array. | Assert product shape, not total catalog size. |
| `GET /api/v1/products/{id}` | Existing seeded id returns `200`; unknown high id returns `404` with `Product not found`; unauthenticated existing id returns `401`. | Use first id from authenticated product list for `200`; use high id for `404`. |
| `GET /api/v1/users/chat-system-prompt` | Requires auth; new users receive a non-empty default prompt. | Assert field shape, not exact default copy. |
| `PUT /api/v1/users/chat-system-prompt` | Valid prompt persists. Over 5000 chars returns `400`, though OpenAPI only documents `200`/`401`. Wrong-field body returned `200` and stored `null`. | Cover valid update and `401`; length `400` is backend-observed. Avoid wrong-field test unless documenting a bug. |
| `GET /api/v1/users/tool-system-prompt` | Requires auth; new users receive a non-empty default prompt. | Assert field shape, not exact default copy. |
| `PUT /api/v1/users/tool-system-prompt` | Valid prompt persists. Over 5000 chars returns `400`, though OpenAPI only documents `200`/`401`. Wrong-field body returned `200` and stored `null`. | Cover valid update and `401`; length `400` is backend-observed. Avoid wrong-field test unless documenting a bug. |
| `GET /api/v1/users` | Authenticated users receive `200` with an array. Fresh generated users appear while the test runs. Unauthenticated requests return `401`. | Assert array shape and generated user presence, not total list size or ordering. |
| `GET /api/v1/users/{username}` | Existing generated username returns `200`; missing username returns `404`; unauthenticated requests return `401`. | Assert generated-user fields for `200`; assert standard auth and missing-user errors. |
| `GET /api/v1/cart` | Fresh generated users receive an empty cart with `totalPrice: 0` and `totalItems: 0`; unauthenticated requests return `401`. | Safe to assert complete empty-cart response. |
| `DELETE /api/v1/cart` | Clearing a fresh empty cart returns `204`; follow-up `GET /cart` returns empty state. Unauthenticated requests return `401`. | Verify post-delete empty state without depending on cart item setup. |
| `POST /api/v1/qr/create` | Authenticated request with `Accept: image/png` and non-empty `text` returns PNG bytes for a `400 x 400` image. Blank text with `Accept: image/png` returns `400` JSON `{ "text": "Text is required" }`. Unauthenticated request returns `401`. | Assert PNG content type/signature/dimensions, blank-text validation, and unauthorized message. |
