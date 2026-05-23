---
name: api-testing-skill
description: Repository-level exploratory API test automation workflow for ai-testers-api. Use when Codex is invoked with $api-testing-skill or needs to inspect api-docs.json, explore live API behavior, update a lesson api-test-plan.md file, add or extend Playwright API tests, create HTTP clients or DTO types, or verify endpoint coverage across l1 through l10.
---

# API Testing Skill

## Overview

Use this repository-level skill to add API regression coverage through an explore-first workflow: confirm the contract, review backend behavior, verify live behavior, document findings, implement focused Playwright tests, and run the right checks.

## Workflow

1. Identify the active lesson folder from the user's request or current working directory.
2. Read that lesson folder's `api-test-plan.md`.
3. Check the relevant operation in the repository-level `api-docs.json`.
4. Review nearby backend/controller/service/exception/security code when available, especially for status codes, auth/role checks, validation, side effects, and cleanup behavior.
5. Inspect existing tests, HTTP clients, fixtures, DTO types, and assertion helpers before adding new patterns.
6. Run exploratory checks with `curl` before implementation for every new or changed endpoint, even when the OpenAPI contract and backend code look clear. Exploratory checks are mandatory. Use `curl` against the live app, keep the commands/results separate from the Playwright regression suite, and cover the intended happy path plus main negative/auth cases.
7. Record exploratory test results in the active lesson folder's `api-test-plan.md` before implementation.
8. Implement the smallest useful coverage for the endpoint.
9. Run newly created or changed tests first.
10. After new tests pass, run the whole suite for that lesson folder.
11. Review the diff and update `api-test-plan.md` so it reflects the API's current state.

Do not assume endpoint behavior while planning. Before writing production tests or clients, complete the pre-implementation gate: OpenAPI check, code review when code is available, mandatory exploratory tests against the live app, and plan notes. In case of remaining doubt, add more exploratory tests or ask the user.

## Exploratory Test Requirement

- Exploratory checks are required before implementing regression tests or HTTP clients for new endpoint coverage.
- Exploratory checks must be performed with `curl` against the live app, not with a temporary Playwright spec unless the user explicitly asks for that.
- Exploratory checks must exercise the live app, not only OpenAPI or backend code.
- Exploratory checks must cover the expected success response and the main negative/auth response for the endpoint.
- Exploratory `curl` results may be captured in terminal output or temporary files, but their observed status codes, response shapes, stable fields, dynamic fields, and discrepancies must be recorded in `api-test-plan.md`.
- Do not convert exploratory results into regression assertions until the behavior is verified as intended and safe to lock down.

## Test Style

- Keep one spec file per endpoint operation.
- Use separate files for the same URL with different HTTP methods.
- Initialize HTTP clients in `test.beforeEach`, following the active lesson's local `tests/api/users/me.spec.ts` pattern when it exists.
- Use comments for phases: `// given`, `// when`, `// then`.
- Order status-code groups ascending: `200`, `201`, `202`, `204`, then `400`, `401`, `403`, `404`, `409`, `422`, `429`.
- Cover the happy path and the main negative path.
- Cover `401` for protected endpoints.
- Cover `403` for role or ownership restrictions.
- Assert status code, content type/cache headers when local helpers exist, and key response body fields.
- Prefer structural assertions for dynamic data, generated ids, timestamps, logs, pagination, and external side effects.
- Avoid locking in behavior that looks like a bug unless the user explicitly wants current-behavior characterization tests.

## Implementation Guidance

- Add or extend HTTP clients only when the endpoint needs them.
- Keep request methods named around API actions, not test scenarios.
- Add DTO types when they improve readability or prevent repeated inline casts.
- Reuse fixtures such as `authenticatedUser` for authenticated flows.
- Create admin or stateful fixtures only when the endpoint requires role checks, ownership checks, seeded data, or cleanup.
- Keep destructive tests isolated and clean up data when the API supports it.
- For public endpoints, include unauthenticated coverage only when it proves public access or validates error handling.
- For protected endpoints, make unauthenticated calls through explicit client methods such as `getXWithoutAuth` when that matches local style.

## API Test Plan Updates

Keep the active lesson folder's `api-test-plan.md` synchronized with work performed.

Record:

- observed status codes,
- stable fields safe for exact assertions,
- dynamic fields needing structural assertions,
- discrepancies between OpenAPI and the live app,
- suspected bugs that should not become regression expectations yet,
- endpoint matrix status changes,
- test files or clients added,
- commands run and whether new tests and the full suite passed.

## Validation

Run the narrow test command first, for example:

```bash
npm test -- tests/api/users/me.spec.ts
```

After newly created tests pass, run the whole suite from the lesson folder:

```bash
npm test
```

If either command cannot run because the app, environment variables, or dependencies are missing, report the exact blocker and do not claim the suite passed.
