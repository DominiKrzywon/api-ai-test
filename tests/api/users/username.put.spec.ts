import { expect, test } from '../../../fixtures/authenticated-user';
import { UsersClient } from '../../../httpclients/users-client';

test.describe('PUT /api/v1/users/{username}', () => {
  let users: UsersClient;

  test.beforeEach(({ request }) => {
    users = new UsersClient(request);
  });

  test('persists changes made by the profile owner', async ({ authenticatedUser }) => {
    // given
    const { user, token } = authenticatedUser;
    const changes = { email: user.email, firstName: 'Updated', lastName: 'Profile' };

    // when
    const response = await users.updateUser(user.username, changes, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ username: user.username, ...changes });
    const saved = await users.getUser(user.username, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ username: user.username, ...changes });
  });

  test('rejects an invalid email', async ({ authenticatedUser }) => {
    // given
    const { user, token } = authenticatedUser;

    // when
    const response = await users.updateUser(user.username, { email: 'invalid-email' }, token);

    // then
    expect(response.status()).toBe(400);
    const saved = await users.getUser(user.username, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ email: user.email });
  });
});
