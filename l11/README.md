# l11

This folder contains the level 11 Playwright API test suite.

## Prerequisites

For this project to work, you need a working Node.js installation.

- Minimum supported version: Node.js `22`
- Recommended version: current LTS, Node.js `24`

Recommended check:

```bash
slawek ai-devs-api (master) $ node --version
v24.14.1
```

If your Node.js version is lower than `22`, upgrade it before continuing. If you can use Node.js `24`, use that.

## Install

From the repository root:

```bash
cd l11
npm install
```

## Environment

Copy the example environment file and fill in the credentials locally:

```bash
cp .env.example .env
```

Required variables:

- `API_LOGIN_USERNAME`
- `API_LOGIN_PASSWORD`
- `API_USER_EMAIL` email address for the configured login user

Optional variables:

- `API_BASE_URL` defaults to `https://awesome.byst.re`

## Test

Run the suite:

```bash
npm test
```
