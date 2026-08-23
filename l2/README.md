# l2

This folder contains the level 2 Playwright API test suite produced by the sign-in lesson.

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
cd l2
npm install
```

## Environment

Copy the example file and fill in the credentials locally. Do not commit `.env` or `.env.local`.

```bash
Copy-Item .env.example .env.local
```

Required variables:

- `API_LOGIN_USERNAME`
- `API_LOGIN_PASSWORD`

Optional variables:

- `API_BASE_URL` defaults to `https://awesome.byst.re`

In CI, set the same variables through the platform's secret store rather than a file.

## Test

Run the suite:

```bash
npm test
```
