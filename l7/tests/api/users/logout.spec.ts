import { AuthClient } from "../../../httpclients/auth-client";
import {
  expectJsonResponse,
  expectNoStoreCaching,
} from "../../../support/assertions/http";
import type { ApiErrorResponse } from "../../../types/auth";
import { expect, test } from "../../../fixtures/authenticated-user";

test.describe("POST /api/v1/users/logout", () => {
  let authClient: AuthClient;

  test.beforeEach(({ request }) => {
    authClient = new AuthClient(request);
  });

  test.describe("200", () => {
    test("logs out the generated user and revokes the login refresh token", async ({
      authenticatedUser,
    }) => {
      // given
      const { token, refreshToken } = authenticatedUser;

      // when
      const response = await authClient.logout(token);

      // then
      expect(response.status()).toBe(200);
      expectNoStoreCaching(response);
      await expect(response.text()).resolves.toBe("");

      const refreshResponse = await authClient.refreshTokens(refreshToken);
      expect(refreshResponse.status()).toBe(401);
      expectJsonResponse(refreshResponse);
      expectNoStoreCaching(refreshResponse);

      const body = (await refreshResponse.json()) as ApiErrorResponse;
      expect(body.message).toBe("Invalid refresh token");
    });
  });

  test.describe("401", () => {
    test("rejects logout without an access token", async () => {
      // when
      const response = await authClient.logoutWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe("Unauthorized");
    });

    test("rejects logout with an invalid access token", async () => {
      // when
      const response = await authClient.logoutWithInvalidToken();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe("Invalid or expired token");
    });
  });
});
