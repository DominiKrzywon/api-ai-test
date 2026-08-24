# API test plan

## POST /api/v1/users/signup

### Contract and exploration

- `../api-docs.json` documents a public JSON endpoint with required `username`, `email`, `password`, `firstName`, and `lastName` fields.
- Username, first name, and last name must be 4-255 characters; password must be 8-255 characters; email must be valid.
- Documented status codes are `201`, `400`, and `429`. `201` has an empty response body.
- Curl from this execution environment returned an unexpected `401` before validation. The live endpoint exercised through the Playwright API client returned the documented `201` and `400` responses, so `401` is not asserted. The shared production `429` limit is intentionally not exercised.

### Coverage

- `201`: random international user generated with Faker.js.
- `400`: duplicate randomly generated username and documented field validation.
- Test data generator supports Brazil, China, France, Germany, Italy, Japan, Poland, Spain, and the United States, while allowing individual request-field overrides.

### Validation

- `npm test -- tests/api/users/signup.spec.ts`: 3 passed.
- Full `npm test` with the existing README credentials for `slaweczek`: 6 passed.
- After replacing invalid generic `toEqual` matcher calls with typed response bodies, reran the signup spec: 3 passed; reran the full suite: 6 passed.
