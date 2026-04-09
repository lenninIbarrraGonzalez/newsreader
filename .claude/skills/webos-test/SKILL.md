---
name: webos-test
description: >
  Launches the webOS TV Simulator, installs the packaged app, and runs automated tests
  using Playwright to verify UI and navigation. Use this skill when the user wants to:
  test the app in the simulator, run the app on webOS, verify a feature works on TV,
  take a screenshot of the app, check if the app installs correctly, or asks "how do I
  test my webOS app". Trigger when simulator, ares-install, ares-launch, or testing
  webOS is mentioned.
---

# webOS TV App Testing

Automates testing of webOS TV apps using the webOS TV Simulator and Playwright.

## Testing approaches

| Method | When to use |
|---|---|
| **Simulator + Playwright** | UI automation, screenshot verification, navigation flows |
| **Simulator manual** | Quick visual check, layout review |
| **Real TV device** | Final acceptance, performance, hardware features |
| **`enact test`** | Unit tests for components (Jest + React Testing Library) |

## Step 1 — Build the app

```bash
cd <app-directory>
npm run pack
# Output goes to ./dist/
```

For development (with hot reload in browser):
```bash
npm run serve
# Opens http://localhost:3000 — works in browser but not TV-specific APIs
```

## Step 2 — Install in Simulator via CLI

```bash
# List available devices (simulator must be running)
ares-devices

# Install the app
ares-install --device simulator ./dist

# Launch the app
ares-launch --device simulator <app-id>

# View logs
ares-log --device simulator -f
```

## Step 3 — Playwright automation (UI tests)

The webOS TV Simulator exposes a Chromium remote debug port. Use Playwright to connect:

```js
// webos-test.spec.js
const {chromium} = require('playwright');

describe('webOS TV App', () => {
  let browser, page;

  beforeAll(async () => {
    // Connect to simulator's remote debug port
    browser = await chromium.connectOverCDP('http://localhost:9998');
    const context = browser.contexts()[0];
    page = context.pages()[0];
  });

  afterAll(async () => {
    await browser.close();
  });

  test('App loads and shows main screen', async () => {
    await page.waitForSelector('[data-component-id="MainPanel"]', {timeout: 5000});
    const screenshot = await page.screenshot({path: 'test-results/main-screen.png'});
    expect(screenshot).toBeTruthy();
  });

  test('Remote control navigation works', async () => {
    // Simulate arrow key press (remote control)
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-component-id="DetailPanel"]');
  });

  test('Back button returns to main', async () => {
    await page.keyboard.press('Escape'); // Back key on webOS remote
    await page.waitForSelector('[data-component-id="MainPanel"]');
  });
});
```

Run with:
```bash
npx playwright test webos-test.spec.js
```

## Step 4 — Unit tests with Enact

```bash
npm test
# Runs Jest with @enact/cli test runner
```

Example component test:
```js
// src/views/__tests__/MainView.test.js
import {render, screen} from '@testing-library/react';
import MainView from '../MainView';

test('renders main panel title', () => {
  render(<MainView />);
  expect(screen.getByText('My App')).toBeInTheDocument();
});
```

## Useful ares debug commands

```bash
# Open Chrome DevTools for the running app
ares-inspect --device simulator --app <app-id>

# Check installed apps
ares-apps --device simulator

# Remove app
ares-install --device simulator --remove <app-id>

# Check device info
ares-deviceinfo --device simulator
```

## Common issues

| Issue | Fix |
|---|---|
| App won't install | Check `appinfo.json` has valid `id` and `type` fields |
| Blank screen | Check console errors via `ares-inspect` |
| Spotlight not working | Ensure at least one `spottable` element exists on first render |
| Luna API fails | Luna APIs are not available in Simulator — use real TV or emulator |
| Simulator not found | Run `ares-setup-device` or check simulator is running |
