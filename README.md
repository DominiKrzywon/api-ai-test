# Playwright API tests

The repository root contains the current Playwright API test suite for the course and staging APIs. Earlier lesson snapshots are available in Git history. See the [API coverage and status report](api-coverage-status.md), the [stakeholder summary](api-coverage-summary.html), and the [lesson workflow](LESSON_WORKFLOW.md).

## Prerequisites

For this project to work, you need a working Node.js installation.

- Minimum supported version: Node.js `22`
- Recommended version: current LTS, Node.js `24`

```bash
node --version
```

If your Node.js version is lower than `22`, upgrade it before continuing. If you can use Node.js `24`, use that.

## Install

From the repository root:

```bash
npm ci
```

## Environment

Copy the example environment file and fill in the credentials locally:

```bash
cp .env.example .env
```

Required variables:

- `API_LOGIN_USERNAME`
- `API_LOGIN_PASSWORD`
- `API_USER_EMAIL` email address for the configured login user

Optional variables:

- `API_BASE_URL` defaults to `https://awesome.byst.re`

The `admin` project uses a separate staging API. Set `ADMIN_API_LOGIN_USERNAME`
and `ADMIN_API_LOGIN_PASSWORD` in your local `.env` or CI environment.
`ADMIN_API_BASE_URL` defaults to `https://aitesters.byst.re`. The fixture signs in
for each test and verifies the account has `ROLE_ADMIN`.

The staging project also runs checkout with a generated client and disposable product.
It uses the client token for shopping and the administrator token for status changes
and fixture cleanup.

## Test

Run both Playwright projects with two workers, or select one:

```bash
npm test
npm run test:api
npm run test:admin
```

The GitHub Actions workflow can be started manually after setting the five
credentials and email values listed above as repository secrets.

### Scenariusz MFA bez workera Playwright

```powershell
npm run test:mfa
```

Polecenie uruchamia cykl MFA przez klienta HTTP Playwrighta w jednym procesie. Domyślnie korzysta ze stagingu `https://aitesters.byst.re`, tworzy jednorazowe konto i usuwa je po przebiegu. Lokalny backend można wskazać przez `npm run test:mfa -- http://127.0.0.1:4001`.
