# API test plan — lesson 5

## JWT authentication flow assessment

| Operation | Documented contract | Live `curl` result (2026-08-24) | Assessment |
| --- | --- | --- | --- |
| `POST /api/v1/users/signup` | Public; `201`, `400`, or `429` | Not retested with corrected PowerShell-to-`curl` transport because account creation would leave test data | Outside the requested login-token flow. Earlier `401` observation was invalidated by the quoting diagnosis and is not treated as API behavior. |
| `POST /api/v1/users/signin` | Public; valid credentials return `200` with `token` and `refreshToken`; invalid input returns `400`; bad credentials return `422` | Raw `curl`: `200`, `400`, and `422` as documented; Playwright API client: `200` | Conforms to the documented contract. |
| `GET /api/v1/users/me` | `bearerAuth`; `200` or `401` | Raw `curl`: `200` with the login-issued JWT and matching username; `401` without a token | Confirmed: the login-issued bearer JWT is accepted by a protected endpoint and missing authentication is rejected. |
| `POST /api/v1/users/refresh` | Public; `200` rotated pair, `400`, `401`, or `429` | Valid-token flow not executed to avoid mutating the supplied account's active session | Source and backend integration tests indicate rotation and reuse detection; live acceptance remains unverified. |
| `POST /api/v1/users/logout` | `bearerAuth`; `200` or `401` | Valid-token flow not executed because it revokes the supplied account's refresh tokens | Source and backend integration tests cover revocation; live acceptance remains unverified. |

### Exploration notes

- `curl https://awesome.byst.re/v3/api-docs` returned `200`. Both the live document and repository-root `api-docs.json` declare `bearerAuth` as `http`/`bearer`/`JWT`; `signin`, `signup`, and `refresh` as public; and `me` and `logout` as bearer-protected. The live document additionally declares `400` for refresh, which the local snapshot omits.
- Initial PowerShell commands passed JSON as a native-process argument and produced misleading `401` results. Windows PowerShell/native argument quoting altered the request body. Passing `ConvertTo-Json` output to `curl.exe --data-binary '@-'` through stdin fixed the transport and produced the documented statuses. The initial `401` results are not API discrepancies.
- Corrected raw `curl` checks confirmed: valid sign-in `200`, short-field validation `400`, invalid credentials `422`, authenticated `/me` `200`, and unauthenticated `/me` `401`.
- The login response contains a three-segment JWT and a refresh token. `Authorization: Bearer <token>` produced `200` from `/api/v1/users/me`, whose username matched the login response. Token values and account data were not displayed or retained.
- Source review shows the intended flow is sound: `WebSecurityConfig` permits the three entry routes, `JwtTokenFilter` extracts only `Authorization: Bearer <JWT>`, validates the signed token, and places the resulting authentication in the security context. `UserService.signIn` creates a one-hour JWT (default) plus a refresh token. Refresh tokens are SHA-256-hashed at rest, rotate on use, and a reused token revokes its family. Logout deletes all of the user’s refresh tokens; it does not revoke already-issued access JWTs.
- Source integration tests cover sign-in-to-protected-route acceptance, refresh rotation/reuse rejection, and refresh-token invalidation on logout. They demonstrate intended local behavior, not the current authoritative deployment behavior.

### Eksploracja przed fixture `authenticatedUser` i testami `/users/me`

- 2026-08-24: wygenerowany użytkownik został zarejestrowany przez surowy `curl` (`201`), a następnie zalogowany (`200`). Odpowiedź logowania zawierała strukturalnie poprawny, trzysegmentowy JWT.
- `GET /api/v1/users/me` z JWT zwrócił `200 application/json`. Pola odpowiedzi: `id`, `username`, `email`, `roles`, `firstName`, `lastName`; dane tożsamości odpowiadały wygenerowanemu użytkownikowi, rola wynosiła `ROLE_CLIENT`, a `id` było liczbą całkowitą.
- `GET /api/v1/users/me` bez tokenu zwrócił `401 application/json;charset=UTF-8` oraz `{ "message": "Unauthorized" }`.
- `GET /api/v1/users/me` z niepoprawnym JWT zwrócił `401 application/json;charset=UTF-8` oraz `{ "message": "Invalid or expired token" }`.
- Wszystkie trzy odpowiedzi `/users/me` zawierały `Cache-Control: no-cache, no-store, max-age=0, must-revalidate`.
- Obaj tymczasowi użytkownicy utworzeni podczas eksploracji zostali usunięci przez `DELETE /api/v1/users/{username}/right-to-be-forgotten`; oba wywołania zwróciły `204`.

### Verification

- Exploratory checks: corrected raw `curl` against `https://awesome.byst.re` — completed; `200`, `400`, `401`, and `422` behavior matched the assessed contract.
- Existing narrow test: `npm test -- tests/api/users/signin.spec.ts` — passed, 3 tests. Dependencies were installed with `npm ci` first because `l5/node_modules` was absent.
- Browser runtime: Chromium was installed with `npx playwright install chromium`. The MCP browser runtime currently reports no available browser connections, which is separate from the local Playwright browser installation.
- Agent guidance: `AGENTS.md` documents the verified Windows PowerShell raw-curl stdin pattern and the required `signin -> Bearer -> /users/me` verification flow so future explorations do not misclassify native JSON quoting failures as API `401` responses.
- Fixture: `fixtures/authenticated-user.ts` pokazuje wprost biznesowy lifecycle `registration -> login -> use -> deletion`. Szczegóły asercji są wydzielone do nazwanych funkcji pomocniczych, a fixture udostępnia `{ user, token }`.
- Klient i typy: dodano `httpclients/users-client.ts` oraz `types/users.ts` dla chronionych operacji użytkownika i odpowiedzi `UserResponse`.
- Pokrycie: `tests/api/users/me.spec.ts` obejmuje `200` dla JWT z fixture oraz `401` bez tokenu i z niepoprawnym tokenem; grupy są ułożone rosnąco według statusu.
- Wąski test po finalnym refaktorze: `npm test -- tests/api/users/me.spec.ts` — 3 passed.
- Pełna suite po finalnym refaktorze: `npm test` — 12 passed.
- Podczas jednego uruchomienia wąskiego speca origin za Cloudflare zwrócił przejściowe `521` dla wszystkich wywołań, także bez uwierzytelnienia. `GET /actuator/health` zaraz potem zwrócił `200`; ponowienie wąskiego speca i pełnej suite przeszło, więc nie jest to regresja fixture.
