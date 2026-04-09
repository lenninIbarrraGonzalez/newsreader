---
name: tv-navigate-test
description: >
  Tests and validates remote control navigation flows in webOS TV Enact apps, ensuring
  Spotlight focus moves correctly through all interactive elements. Use this skill when
  the user wants to: test remote control navigation, verify focus order, debug Spotlight
  issues, check that up/down/left/right/enter/back keys work, or asks "why isn't focus
  moving" or "the remote doesn't work". Trigger for any Spotlight, focus, or TV remote
  navigation issue.
---

# TV Remote Control Navigation Testing

Validates Spotlight focus navigation for LG TV remote controls in Enact/Sandstone apps.
The remote control IS the primary input — navigation must be flawless.

## Remote control key mapping

| Remote key | Keyboard equivalent | webOS keyCode |
|---|---|---|
| Arrow Up | `ArrowUp` | 38 |
| Arrow Down | `ArrowDown` | 40 |
| Arrow Left | `ArrowLeft` | 37 |
| Arrow Right | `ArrowRight` | 39 |
| OK / Enter | `Enter` | 13 |
| Back | `Escape` | 461 |
| Home | — | 36 |
| Play | — | 415 |
| Pause | — | 19 |
| Stop | — | 413 |
| Fast Forward | — | 417 |
| Rewind | — | 412 |

## Step 1 — Spotlight basics

Spotlight is Enact's focus management system. Key rules:
- All interactive elements must be `spottable` (Sandstone components are automatically)
- Only one element has focus at a time — it's highlighted visually
- Focus moves in 2D: up/down/left/right from the currently focused element
- `Enter` activates the focused element
- `Escape/Back` closes panels or returns to previous

## Step 2 — Manual navigation checklist

For every screen in the app, verify:

```
[ ] On panel open, the correct first element gets focus
[ ] Arrow keys move focus to adjacent elements (no dead ends)
[ ] Enter/OK activates buttons and list items
[ ] Back/Escape returns to the previous panel or closes modals
[ ] Focus doesn't get trapped in a container with no exit
[ ] Scrollable containers scroll when focus reaches the edge
[ ] After a data load, focus returns to the correct position
[ ] Modal/Popup traps focus inside until closed
[ ] Long press (1s hold) doesn't cause unintended actions
```

## Step 3 — Common Spotlight bugs and fixes

### Focus doesn't appear on screen load
```jsx
// FIX: Set defaultElement on Panel
<Panel defaultElement=".my-first-button">
  <Button className="my-first-button">Start</Button>
</Panel>
```

### Focus jumps unexpectedly
```jsx
// FIX: Use spotlightId to anchor named targets
import Spotlight from '@enact/spotlight';

// In component:
<Button spotlightId="confirm-btn">Confirm</Button>

// Programmatically move focus:
Spotlight.focus('confirm-btn');
```

### Focus trapped / can't move out of a container
```jsx
// FIX: Use spotlightRestrict on containers
// 'self-only' — focus stays inside (use for modals)
// 'self-first' — prefer inside, but can exit
// 'none' — no restriction (default)

<Popup spotlightRestrict="self-only" open={open}>
  <Button>OK</Button>
  <Button>Cancel</Button>
</Popup>
```

### Focus lost after state update
```jsx
// FIX: Preserve focus across re-renders with preserveId
<VirtualList
  // Use item key to preserve spotlight across data refreshes
  itemRenderer={({index, ...rest}) => (
    <Item {...rest} key={data[index].id}>
      {data[index].title}
    </Item>
  )}
/>
```

### Back key not handled
```jsx
// FIX: Listen for back in App root
import {handle, adaptEvent} from '@enact/core/handle';
import {is} from '@enact/core/keymap';

const handleKeyDown = (e) => {
  if (is('back', e.keyCode)) {
    // handle back navigation
  }
};
```

## Step 4 — Automated navigation test with Playwright

```js
// navigate.test.js
test('Full remote navigation flow', async ({page}) => {
  // Launch app in simulator first

  // Check initial focus
  const focused = await page.evaluate(() =>
    document.activeElement?.textContent
  );
  expect(focused).toBe('Home');

  // Navigate down
  await page.keyboard.press('ArrowDown');
  const newFocus = await page.evaluate(() =>
    document.activeElement?.textContent
  );
  expect(newFocus).toBe('Settings');

  // Enter settings
  await page.keyboard.press('Enter');
  await page.waitForSelector('[data-panel="settings"]');

  // Go back
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-panel="main"]');
});
```

## Step 5 — Simulator shortcut keys

In the webOS TV Simulator window:
- `F1` — toggle remote control overlay
- Arrow keys on keyboard → remote arrows
- `Enter` → OK button
- `Esc` → Back button
- `F5` → Home button
