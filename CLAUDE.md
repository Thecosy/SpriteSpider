# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SpriteSpider is a Playwright-based testing framework with AI-powered test capabilities using the Midscene library. It includes an Electron desktop app for running and managing Playwright tests.

## Commands

### Run Playwright Tests
```bash
# Run all tests
npx playwright test

# Run a specific test file
npx playwright test tests/todo-mvc-ai-example.spec.ts

# Run with a specific grep pattern
npx playwright test -g "ai todo"

# Run in headed mode
npx playwright test --headed

# Run with debug mode
npx playwright test --debug
```

### Electron App
```bash
# Run the Electron app
npm run electron

# Run with dev tools open
npm run electron:dev
```

## Architecture

### Test Structure
- **tests/**: Main test directory containing Playwright spec files
- **tests/fixture/fixture.ts**: Custom test fixtures extending Playwright with Midscene AI capabilities
- **tests-examples/**: Example tests for reference

### AI Testing with Midscene
Tests use `@midscene/web` for AI-powered browser interactions. Import the custom fixture instead of base Playwright:

```typescript
import { test } from './fixture/fixture';

test('example', async ({ page, ai, aiQuery, aiAssert }) => {
  await ai('click the submit button');  // Natural language actions
  const result = await aiQuery('string[], list of visible items');  // Query page content
  await aiAssert('the form was submitted successfully');  // AI assertions
});
```

Available AI fixtures: `ai`, `aiAction`, `aiQuery`, `aiAssert`, `aiWaitFor`

### Electron App (electron/)
Desktop GUI for running Playwright tests with these IPC handlers:
- `run-playwright`: Execute Playwright with configurable options (spec, project, grep, headed, debug, trace)
- `run-shell-task`: Execute arbitrary shell commands
- `list-playwright-specs`: List available test files
- `stop-process`: Stop a running test/task process
- `open-playwright-report`: Open the Playwright HTML report in the default browser

Features:
- Real-time output streaming (stdout/stderr displayed as tests run)
- Stop button to cancel running tests
- Open Report button to view Playwright HTML reports

### Configuration
- **playwright.config.ts**: Test config with 90s timeout, Chromium project, Midscene reporter
- **.env**: Environment variables loaded via dotenv (supports BASE_URL, TEST_USERNAME, etc.)
