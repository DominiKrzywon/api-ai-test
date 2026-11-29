- always run newly created tests to make sure they pass
- once you confirmed that new tests passed run the whole suite to avoid regressions
- order tests by response code ascending (200 -> 400 -> 401 -> 404)
- use given (test setup), when (tested action), then (assertions)
- while creating a plan never assume anything. In case of doubt, check `api-docs.json` file, explore live app or ask me
- initialize httpClients in test setup (see example in `tests/api/users/me.spec.ts`)
- keep `api-coverage-status.md` current as the repository-wide source for API coverage, findings, and validation status. Update `api-coverage-summary.html` when stakeholder metrics or status change.
- treat `https://awesome.byst.re` as the authoritative course API contract: preserve compatibility with its documented and live behavior, verify uncertain expectations against that environment, and keep the affected suites green when the contract changes

## Failure triage

- Start triage on unexpected responses, failed assertions, and setup or cleanup failures. Capture the first failure even when a retry passes.
- For functional defects, attempt a minimal independent reproduction with isolated data and a control case. Check the documented contract and distinguish product, test, data, and runner failures. For suspected security issues, document observed evidence and review available source defensively.
- Report findings in the same task and record unresolved findings in the coverage report. Include environment, date, impact, prerequisites, safe functional reproduction steps, expected and actual behavior, frequency, sanitized evidence, and classification. If blocked, report the blocker and what was attempted.
- Keep regression expectations aligned with the confirmed contract.
