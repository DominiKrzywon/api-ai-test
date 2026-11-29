import { expect, test } from '../../../fixtures/disposable-user';
import { UserGenerator } from '../../../generator/user-generator';
import { UsersClient } from '../../../httpclients/users-client';

test.describe('PUT /api/v1/users/{username} on staging', () => {
  let users: UsersClient;

  test.beforeEach(({ request }) => {
    users = new UsersClient(request);
  });

  test('persists an administrator edit to a client profile', async ({ adminToken, disposableUser }) => {
    // given
    const { username, email } = disposableUser.user;
    const changes = { email, firstName: 'AdminEdited' };

    // when
    const response = await users.updateUser(username, changes, adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ username, ...changes, roles: ['ROLE_CLIENT'] });
    const saved = await users.getUser(username, disposableUser.token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ username, ...changes });
  });

  test('rejects an occupied email and preserves the original profile', async ({ adminToken, disposableUser, otherDisposableUser }) => {
    // given
    const { username, email, firstName, lastName } = disposableUser.user;
    const changes = { email: otherDisposableUser.user.email };

    // when
    const response = await users.updateUser(username, changes, adminToken);

    // then
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({ message: 'Email is already in use' });
    const saved = await users.getUser(username, disposableUser.token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ username, email, firstName, lastName });
  });

  test('rejects changes to another client profile', async ({ disposableUser, otherDisposableUser }) => {
    // given
    const { user, token } = disposableUser;
    const changes = { email: user.email, firstName: 'OtherClient' };

    // when
    const response = await users.updateUser(user.username, changes, otherDisposableUser.token);

    // then
    expect(response.status()).toBe(403);
    const saved = await users.getUser(user.username, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ username: user.username, firstName: user.firstName });
  });

  test('returns 404 when an administrator edits a missing user', async ({ adminToken }) => {
    // given
    const { username, email } = UserGenerator.generateUser();

    // when
    const response = await users.updateUser(username, { email }, adminToken);

    // then
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ message: "The user doesn't exist" });
  });
});
