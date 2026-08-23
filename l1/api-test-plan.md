# API test plan

## POST /api/v1/users/signin

### Contract in `../api-docs.json`

- Request: JSON `LoginDto` with `username` and `password`; both fields have a documented length of 4-255 characters.
- Documented responses: `200` (`LoginResponseDto`), `400` (field validation), `422` (invalid username/password), and `429` (rate limited).
- A successful response is documented to contain `token`, `refreshToken`, `username`, `email`, `firstName`, `lastName`, and `roles`.

### Exploratory curl results - 2026-08-23

The live OpenAPI document at `https://awesome.byst.re/v3/api-docs` declares the same endpoint and response codes as the repository contract.
The repository root `README.md` also gives the same unauthenticated curl request using `slaweczek` / `slaweczek`.

| Scenario | Expected by contract | Observed live result |
| --- | --- | --- |
| Supplied `dusiek` login credentials | 200 | 401, JSON `{ "message": "Unauthorized" }` |
| Supplied `dusiek` login credentials without a sentence-ending period | 200 | 401, same JSON response |
| Supplied `slaweczek` / `slaweczek` credentials | 200 | 401, same JSON response |
| Supplied `dusiek1` / `Test123` credentials | 200 | 401, same JSON response |
| Supplied `dusiek1` / `Test123.` credentials | 200 | 401, same JSON response |
| Both fields shorter than 4 characters | 400 validation response | 401, same JSON response |

All observed responses had `Content-Type: application/json;charset=UTF-8` and `Cache-Control: no-cache, no-store, max-age=0, must-revalidate`.

### Contract status

The endpoint is reachable, but its live behaviour currently conflicts with both the repository and live OpenAPI contracts. No regression assertions have been added for the unexpected universal `401` response: it appears to be a service/configuration issue, and characterizing it as the intended login contract would conceal the documented `200`, `400`, and `422` behaviours. Valid working credentials or a restored endpoint are required before a passing positive login regression suite can be implemented.

### Backend diagnosis

The added `test-secure-backend` source shows that `/api/v1/users/signin` is intentionally public in `WebSecurityConfig`, and `JwtTokenFilter` forwards requests without an `Authorization` header. A live `POST /api/v1/users/signup` request with an empty JSON body returned the expected `400` validation response, confirming that public routes are not globally blocked.

The current `401` is therefore produced within the live sign-in flow for supplied credentials, not by missing Bearer authentication. The checked backend seeds only `admin`, `client`, `client2`, and `client3` in demo profiles; it does not seed `slaweczek` or `dusiek`. The live service also returned `401` for `client` / `client`, which indicates that its deployed database/profile is not using those demo users. The safe production solution is to register a dedicated test account and authenticate with that account, or explicitly configure the deployment to seed/bootstrap the intended account.

On 2026-08-23, the user supplied a successful response for `dusiek1`; repeat curl requests from this environment using both `Test123` and `Test123.` still returned `401`. A read-only `GET /api/v1/users/me` request using the supplied access token returned `200` for `dusiek1`, proving that this environment can access the same live account. The supplied password therefore differs from the password recorded for that account. Do not add a `200` regression assertion until the same curl command succeeds against the authoritative API.

### Browser versus curl investigation

The Playwright MCP browser successfully submitted `dusiek1` / `Test123.` through `https://awesome.byst.re/login`. Its `POST /api/v1/users/signin` request returned `200`. The request used the same JSON contract and no `Authorization` header. Repeating that request from the command environment with the same request body plus the browser's `Accept`, `Referer`, `User-Agent`, and `X-Client-Session-Id` headers still returned `401`.

This establishes that the credentials and login route are valid. The discrepancy is specific to the command/API-test execution path (for example, a different egress IP, edge routing, or server instance), not to the application payload. `ollama-mock` is unrelated: it only emulates the model service used by `/api/v1/ollama/*` endpoints and has no role in user authentication, JWT issuance, or the user database.

### Browser API exploration - final contract

Playwright browser API requests on the authoritative host verified the documented contract:

| Scenario | Observed result | Stable assertions |
| --- | --- | --- |
| `slaweczek` / `slaweczek` | 200 | JSON login response with non-empty JWT and refresh token; username and client role |
| Both fields shorter than 4 characters | 400 | JSON field-error map with documented minimum-length messages |
| Unknown well-formed credentials | 422 | JSON `{ "message": "Invalid username/password supplied" }` |

All three browser API responses used `Cache-Control: no-cache, no-store, max-age=0, must-revalidate`. The command-line curl path still returned 401 for the same valid credentials, while browser calls returned the documented contract. The regression suite will use browser-origin `fetch` calls through a reusable API client; it makes API calls only and does not assert UI behavior.

### Implemented coverage

- `httpclients/auth-client.ts`: reusable browser-origin client for `POST /api/v1/users/signin`.
- `types/auth.ts` and `types/http.ts`: request, response, and transport types.
- `support/config.ts` and `support/assertions/http.ts`: credentials configuration and shared HTTP assertions.
- `tests/api/users/signin.spec.ts`: `200`, `400`, and `422` coverage in ascending status-code order.

### Credential configuration

- `support/config.ts` requires `API_LOGIN_USERNAME` and `API_LOGIN_PASSWORD`; no real credentials are stored in source files.
- `playwright.config.ts` loads ignored `.env` and `.env.local` files through `dotenv`; process environment variables remain suitable for CI secret injection.
- `.env.example` documents the required variables without values.

### Validation

- `npm test -- tests/api/users/signin.spec.ts` passed: 3 tests (`200`, `400`, `422`).
- `npm test` passed: 3 tests, no regressions in the L1 suite.
- After the credential-config change, the suite correctly failed fast when `API_LOGIN_USERNAME` was absent. With credentials supplied through process environment variables, the focused and full suites both passed: 3 tests (`200`, `400`, `422`).
