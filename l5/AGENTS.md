# Lesson 5 agent instructions

The repository-level `AGENTS.md` rules still apply. Follow these additional rules whenever exploring the live API from Windows PowerShell.

## Raw curl requests from PowerShell

- Use `curl.exe`, not the PowerShell `curl` alias.
- Do not pass JSON directly as a native-process argument with `--data-raw $payload` or inline quoting. Windows PowerShell can alter the quoting and send malformed JSON. In this API, that can misleadingly surface as `401 Unauthorized` even for a public endpoint.
- Serialize the body with `ConvertTo-Json -Compress` and pipe it to `curl.exe --data-binary '@-'`. This is the verified transport pattern:

```powershell
$payload = @{
  username = $env:API_LOGIN_USERNAME
  password = $env:API_LOGIN_PASSWORD
} | ConvertTo-Json -Compress

$payload | curl.exe -sS `
  -X POST 'https://awesome.byst.re/api/v1/users/signin' `
  -H 'Accept: application/json' `
  -H 'Content-Type: application/json' `
  --data-binary '@-'
```

- Never print, commit, or retain passwords, access tokens, or refresh tokens. Use environment variables and redact diagnostic output.
- Before reporting a live API discrepancy, repeat any JSON request using the stdin pattern above. Treat results obtained only with inline/native JSON quoting as invalid evidence.

## Required JWT verification flow

When assessing whether login-issued JWTs work, verify the complete flow against `https://awesome.byst.re`:

1. Send valid credentials to `POST /api/v1/users/signin` using the stdin curl pattern. Expect `200` with `token` and `refreshToken`.
2. Confirm only structurally that `token` has three JWT segments; do not output the token.
3. Call `GET /api/v1/users/me` with `Authorization: Bearer <token>`. Expect `200` and confirm that the returned username matches the login response.
4. Call the same endpoint without authorization. Expect `401`.
5. For login negative coverage, verify short fields return `400` and well-formed invalid credentials return `422`.
6. Record the observed results in `api-test-plan.md`.

Verified on 2026-08-24: corrected raw curl produced login `200`, authenticated `/users/me` `200`, unauthenticated `/users/me` `401`, validation `400`, and invalid credentials `422`.

## Playwright and MCP setup

- Raw curl API exploration does not require npm dependencies or a browser.
- If lesson dependencies are missing, run `npm ci` from `l5`.
- If a local Playwright UI/browser check is needed, run `npx playwright install chromium`. Verify the browser can launch before using it.
- MCP Browser availability is separate from the local Playwright package and downloaded Chromium binary. Installing Playwright browsers does not create an MCP browser connection. If MCP reports `No browser is available`, report that the Codex Browser/Chrome connection is unavailable and use raw curl or the repository test client for API semantics unless the user specifically requires browser UI interaction.
