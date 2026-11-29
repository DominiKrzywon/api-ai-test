import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { createHmac, randomUUID } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';

function totp(secret, timestamp, { period = 30, digits = 6, algorithm = 'sha1' } = {}) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...secret.toUpperCase()].map((letter) => {
    const value = alphabet.indexOf(letter);
    assert.ok(value >= 0, 'Invalid Base32 input');
    return value.toString(2).padStart(5, '0');
  }).join('');
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(timestamp / period)));
  const hash = createHmac(algorithm, key).update(counter).digest();
  const offset = hash.at(-1) & 15;
  const value = (hash.readUInt32BE(offset) & 0x7fffffff) % (10 ** digits);
  return String(value).padStart(digits, '0');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const publicVector = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
  assert.equal(totp(publicVector, 59, { digits: 8 }), '94287082');
  assert.equal(totp(publicVector, 1111111109, { digits: 8 }), '07081804');
  assert.equal(totp(publicVector, 59), '287082');
  console.log('TOTP: RFC 6238 vectors and six-digit output passed');

  if (process.argv[2]) await runMfaLifecycle(process.argv[2]);
}

export async function runMfaLifecycle(baseUrl, send = fetch) {
  const base = new URL(baseUrl);
  assert.ok(['http://127.0.0.1:4001', 'http://localhost:4001', 'https://aitesters.byst.re']
    .includes(base.origin), 'Use the isolated local backend or the MFA staging environment');

  const username = 'mfa-' + randomUUID().slice(0, 12);
  const password = 'DemoA1!' + randomUUID();
  const credentials = { username, password };
  let token;
  let accountCreated = false;
  let lifecycleError;

  async function request(method, path, expected, { body, authenticated = false } = {}) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (authenticated) headers.Authorization = 'Bearer ' + token;

    let response;
    try {
      response = await send(new URL('/api/v1/users' + path, base), {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      throw new Error(method + ' ' + path + ' transport: ' + (error.cause?.code ?? error.name));
    }
    console.log(method, path.replace(username, '<test-user>'), response.status);
    assert.equal(response.status, expected, method + ' ' + path.replace(username, '<test-user>'));
    const raw = await response.text();
    return raw ? JSON.parse(raw) : undefined;
  }

  const authenticated = { authenticated: true };
  const signin = () => request('POST', '/signin', 200, { body: credentials });
  const status = () => request('GET', '/2fa/status', 200, authenticated);
  const assertToken = (value) => assert.ok(typeof value === 'string' && value.length > 0, 'Expected token');

  try {
    await request('POST', '/signup', 201, {
      body: { ...credentials, email: username + '@example.com', firstName: 'Tester', lastName: 'Discovery' },
    });
    accountCreated = true;
    token = (await signin()).token;
    assertToken(token);
    assert.equal((await status()).enabled, false);

    const setup = await request('POST', '/2fa/setup', 200, authenticated);
    const uri = new URL(setup.otpAuthUri);
    const settings = {
      period: Number(uri.searchParams.get('period')),
      digits: Number(uri.searchParams.get('digits')),
      algorithm: uri.searchParams.get('algorithm')?.toLowerCase(),
    };
    assert.ok(uri.protocol === 'otpauth:' && uri.hostname === 'totp', 'Expected TOTP URI');
    assert.ok(settings.period === 30 && settings.digits === 6 && settings.algorithm === 'sha1', 'Unexpected TOTP parameters');
    assert.ok(/^[A-Z2-7]{32}$/.test(setup.secret), 'Expected Base32 secret');
    const code = () => totp(setup.secret, Date.now() / 1000, settings);
    const nextWindow = () => {
      const periodMs = settings.period * 1000;
      return wait(periodMs - Date.now() % periodMs + 1000);
    };

    const confirmation = await request('POST', '/2fa/confirm', 200, { ...authenticated, body: { code: code() } });
    assert.ok(confirmation.recoveryCodes.length > 0, 'Expected recovery codes');
    assert.equal((await status()).unusedRecoveryCodes, confirmation.recoveryCodes.length);

    await nextWindow();
    const challenge = await signin();
    assert.equal(challenge.mfaRequired, true);
    assertToken(challenge.challengeToken);
    assert.ok(!challenge.token && !challenge.refreshToken, 'Password step returned session tokens');
    const session = await request('POST', '/signin/2fa', 200, {
      body: { challengeToken: challenge.challengeToken, code: code() },
    });
    assertToken(session.token);
    assertToken(session.refreshToken);
    token = session.token;
    assert.equal((await status()).enabled, true);

    await nextWindow();
    const replacement = await request('POST', '/2fa/recovery-codes', 200, {
      ...authenticated,
      body: { password, code: code() },
    });
    assert.ok(replacement.recoveryCodes.length > 0, 'Expected replacement recovery codes');
    await request('POST', '/2fa/disable', 200, {
      ...authenticated,
      body: { password, code: replacement.recoveryCodes[0] },
    });
    assert.equal((await status()).enabled, false);
    token = (await signin()).token;
    assertToken(token);
  } catch (error) {
    lifecycleError = error;
    throw error;
  } finally {
    if (token) {
      try {
        await request('DELETE', '/' + username + '/right-to-be-forgotten', 204, authenticated);
      } catch (error) {
        const cleanupError = new Error('Cleanup failed for generated account ' + username, { cause: error });
        if (lifecycleError) throw new AggregateError([lifecycleError, cleanupError], 'MFA lifecycle and cleanup failed');
        throw cleanupError;
      }
    } else if (accountCreated) {
      console.error('Cleanup could not authenticate for generated account ' + username);
    }
  }
}


