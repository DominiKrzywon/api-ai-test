# l1

This folder is the training starting point. It intentionally contains only `package.json` and this README.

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
cd l1
npm install
npx playwright install chromium
```

## What To Do Next

After installation, add the project files for the first revision:

- Playwright configuration
- test files
- type definitions
- optional `.gitignore`

If you want to verify the setup after adding tests, run:

```bash
npm test
```
