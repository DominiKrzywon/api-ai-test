# Task: Test Public OpenAPI Documentation

Create Playwright API tests that verify the public OpenAPI documentation is reachable and describes the expected authentication rules.

Use the public endpoint:

```text
GET /v3/api-docs
```

This endpoint does not require JWT authentication.

## Requirements

Write a Playwright API test that:

1. Sends `GET /v3/api-docs`.
2. Asserts that the response status is `200`.
3. Asserts that the response is JSON.
4. Parses the response body as JSON.
5. Asserts that the `openapi` field exists and starts with `3.`.
6. Asserts that `info.title` exists.
7. Asserts that `paths["/api/v1/users/signin"]` exists.
8. Asserts that `paths["/api/v1/users/password/forgot"]` exists.
9. Asserts that protected endpoints declare `bearerAuth`.
10. Asserts that public endpoints like signin and forgot password do not require `bearerAuth`.

## Suggested Protected Endpoint

Use at least one protected endpoint from the OpenAPI documentation, for example:

```text
/api/v1/users/me
```

The operation should declare security similar to:

```json
[
  {
    "bearerAuth": []
  }
]
```

## Public Endpoints To Check

These endpoints should not require `bearerAuth`:

```text
POST /api/v1/users/signin
POST /api/v1/users/password/forgot
```

## Suggested Test Name

```text
OpenAPI docs expose expected public and protected API contract
```

## Optional Bonus

Add a separate smoke test for Swagger UI:

```text
GET /swagger-ui/index.html
```

Assert:

- HTTP status is `200`,
- response is HTML,
- response body contains `Swagger UI`.
