import { expect, test } from "@playwright/test";
import { UserGenerator } from "../../../generator/user-generator";
import { AuthClient } from "../../../httpclients/auth-client";
import {
  expectJsonResponse,
  expectNoStoreCaching,
} from "../../../support/assertions/http";
import type {
  ApiErrorResponse,
  SignupRequest,
  SignupValidationErrorResponse,
} from "../../../types/auth";
import { validUserEmail } from "../../../../l3/support/config";

test.describe("POST /api/v1/users/signup", () => {
  let authClient: AuthClient;

  test.beforeEach(({ request }) => {
    authClient = new AuthClient(request);
  });

  test.describe("201", () => {
    test("registers a random international user", async () => {
      // given
      const user = UserGenerator.generateUser();

      // when
      const response = await authClient.signUp(user);

      // then
      expect(response.status()).toBe(201);
      expectNoStoreCaching(response);
      await expect(response.text()).resolves.toBe("");
    });
  });

  test.describe("400", () => {
    test("rejects a repeated random user as already registered", async () => {
      // given
      const user = UserGenerator.generateUser({ country: "germany" });
      const firstSignupResponse = await authClient.signUp(user);
      expect(firstSignupResponse.status()).toBe(201);

      // when
      const response = await authClient.signUp(user);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);
      const responseBody = (await response.json()) as ApiErrorResponse;
      expect(responseBody).toEqual({
        message: "Username is already in use",
      });
    });

    test("rejects a repeated random mail as already registered", async () => {
      //given
      const duplicateEmailUser = UserGenerator.generateUser({
        country: "brazil",
        email: validUserEmail,
      });

      //when
      const duplicateResponse = await authClient.signUp(duplicateEmailUser);

      //then
      expect(duplicateResponse.status()).toBe(400);
      expectJsonResponse(duplicateResponse);
      expectNoStoreCaching(duplicateResponse);
      const body = (await duplicateResponse.json()) as ApiErrorResponse;
      expect(body).toEqual({ message: "Email is already in use" });
    });

    test("rejects values that do not satisfy the documented signup schema", async () => {
      // given
      const invalidUser: SignupRequest = {
        username: "abc",
        email: "invalid-email",
        password: "short",
        firstName: "abc",
        lastName: "abc",
      };

      // when
      const response = await authClient.signUp(invalidUser);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);
      const responseBody =
        (await response.json()) as SignupValidationErrorResponse;
      expect(responseBody).toEqual({
        username: "Minimum username length: 4 characters",
        email: "Email should be valid",
        password: "Minimum password length: 8 characters",
        firstName: "Minimum firstName length: 4 characters",
        lastName: "Minimum lastName length: 4 characters",
      });
    });
  });
});
