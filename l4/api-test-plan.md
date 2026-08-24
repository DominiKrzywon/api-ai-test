# API test plan — lesson 4

## OpenAPI infrastructure

| Operation | Observed live result | Regression coverage |
| --- | --- | --- |
| `GET /v3/api-docs` | `200`, JSON OpenAPI `3.1.0`; non-empty `info.title`; selected protected and public operations plus `bearerAuth` (`http`/`bearer`/`JWT`) are declared as expected | `tests/api/openapi/api-docs.spec.ts` — passed |
| `GET /swagger-ui/index.html` | `200`, `text/html`, document title `Swagger UI` | `tests/api/openapi/swagger-ui.spec.ts` — passed |

### Exploration notes

- Live checks were made with `curl`; the OpenAPI document was inspected with `jq`.
- 2026-08-24: `GET https://awesome.byst.re/v3/api-docs` returned `200 application/json`. The document has OpenAPI `3.1.0`, title `JWT Authentication API`, 43 paths, and one `bearerAuth` security scheme (`http`, `bearer`, `JWT`). Supplying an invalid `Authorization: Bearer` header returned `401 application/json;charset=UTF-8`; this endpoint remains covered only for the documented unauthenticated `200` response.
- The repository-root `api-docs.json` contains an older, 32-path snapshot. The regression expectation follows the authoritative live contract and includes the additional SSO, two-factor authentication, and inventory routes.
- Backend configuration (`WebSecurityConfig`) explicitly permits `/v3/api-docs`, `/v3/api-docs/**`, and `/swagger-ui/**` without authentication. The Springdoc configuration points Swagger UI at `/v3/api-docs`.
- The non-canonical URL `/swagger-ui//index.html` returned `401`; it is not covered as a regression expectation. The canonical `/swagger-ui/index.html` returned `200`.
- A browser session was unavailable through MCP, so no browser login was performed. A single API sign-in probe returned `401`; no credential, token, or response body was stored.

### Parser utility

`contracts/openapi-contract.ts` contains selected public and protected operation contracts plus the `bearerAuth` schema. `support/assertions/openapi.ts` provides `expectSchema` and operation-security assertions, keeping `api-docs.spec.ts` focused on the request and its checks.

### Verification

- Narrow test: `npm test -- tests/api/openapi/api-docs.spec.ts` — passed, 1 test (after contract/assertion refactor).
- Full lesson suite: `npm test` — 8 passed, 1 existing failure. `tests/api/users/signin.spec.ts` expects first/last name `Slawek Slaweczek` for `dusiek`, while the live API returned `Dusiek Puchatek`; this is unrelated to the OpenAPI test change.
