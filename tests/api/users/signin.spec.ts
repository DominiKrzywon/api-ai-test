import { expect, test } from "@playwright/test";
import { AuthClient } from "../../../httpclients/auth-client";
import {
  expectJsonResponse,
  expectNoStoreCaching,
} from "../../../support/assertions/http";
import { validLoginCredentials, validUserEmail } from "../../../support/config";
import type {
  ApiErrorResponse,
  LoginResponse,
  LoginValidationErrorResponse,
} from "../../../types/auth";

test.describe("POST /api/v1/users/signin", () => {
  let authClient: AuthClient;

  test.beforeEach(({ request }) => {
    authClient = new AuthClient(request);
  });

  test.describe("200", () => {
    test("authenticates a valid user and returns JWT session details", async () => {
      // when
      const response = await authClient.signIn(validLoginCredentials);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as LoginResponse;
      expect(body).toMatchObject({
        username: validLoginCredentials.username,
        email: validUserEmail,
        firstName: expect.stringMatching(/\S/),
        lastName: expect.stringMatching(/\S/),
        roles: ["ROLE_CLIENT"],
      });
      expect(body.token).toMatch(
        /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/,
      );
      expect(body.refreshToken).toMatch(/^[0-9a-f-]{36}$/);
    });
  });

  test.describe("400", () => {
    test("rejects credentials that do not satisfy documented length validation", async () => {
      // when
      const response = await authClient.signIn({
        username: "abc",
        password: "abc",
      });

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as LoginValidationErrorResponse;
      expect(body).toEqual({
        username: "Minimum username length: 4 characters",
        password: "Minimum password length: 4 characters",
      });
    });
  });

  test.describe("422", () => {
    test("rejects well-formed JSON credentials that do not authenticate", async () => {
      // when
      const response = await authClient.signIn({
        username: "unknown-user",
        password: "wrong-password",
      });

      // then
      expect(response.status()).toBe(422);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body).toEqual({
        message: "Invalid username/password supplied",
      });
    });
  });
});
