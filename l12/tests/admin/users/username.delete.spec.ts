import { expect, test } from '../../../fixtures/disposable-user';
import { UsersClient } from '../../../httpclients/users-client';

test.describe('DELETE /api/v1/users/{username}', () => {
  let users: UsersClient;

  test.beforeEach(({ request }) => {
    users = new UsersClient(request);
  });

  test('returns 204 and removes a client account as administrator', async ({ adminToken, disposableUser }) => {
    // given
    const { username } = disposableUser.user;

    // when
    const response = await users.deleteUser(username, adminToken);

    // then
    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');
    const lookup = await users.getUser(username, adminToken);
    expect(lookup.status()).toBe(404);
  });

  test('rejects a client deleting their account through the admin endpoint', async ({ disposableUser }) => {
    // given
    const { user, token } = disposableUser;

    // when
    const response = await users.deleteUser(user.username, token);

    // then
    expect(response.status()).toBe(403);
    const lookup = await users.getUser(user.username, token);
    expect(lookup.status()).toBe(200);
  });
});
