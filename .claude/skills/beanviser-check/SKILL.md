---
name: beanviser-check
description: >
  Analyzes Beanviser performance reports from webOS TV apps and provides specific
  optimization recommendations. Use this skill when the user shares Beanviser data,
  mentions CPU/memory issues on TV, the app feels slow or laggy, startup time is high,
  or asks "how do I optimize my webOS app". Trigger when Beanviser, performance metrics,
  memory leak, CPU spike, or slow startup is mentioned in the context of webOS TV.
---

# Beanviser Performance Analysis

Interprets Beanviser CPU/memory metrics for webOS TV apps and recommends
targeted optimizations for the TV environment.

## What Beanviser measures

- **CPU usage** — per-process, over time (%)
- **Memory RSS** — resident set size (MB)
- **Memory heap** — V8 heap used/total
- **App launch time** — time from launch to first paint
- **Frame rate** — rendering smoothness

## Step 1 — Read the metrics

Ask the user to paste or share:
- Beanviser screenshots or exported data
- Or describe: "CPU peaks at X%, memory grows to Y MB, startup takes Z seconds"

## Step 2 — Identify the issue category

### High CPU (>30% sustained)
**Likely causes:**
- Animation loops not using CSS transforms (use `transform: translateX()` not `left`)
- Unthrottled scroll/resize event listeners
- Heavy re-renders in React (too many state updates)
- `setInterval` polling too frequently

**Fixes:**
```js
// BAD — triggers layout recalculation
element.style.left = px + 'px';

// GOOD — GPU-accelerated
element.style.transform = `translateX(${px}px)`;

// Throttle scroll events
import throttle from 'lodash/throttle';
const onScroll = throttle(handleScroll, 100);

// Memoize expensive components
import {memo} from 'react';
const MyItem = memo(({data}) => <Item>{data.title}</Item>);
```

### High memory / memory leak (>150MB or growing without bound)
**Likely causes:**
- Event listeners not cleaned up on component unmount
- Subscriptions (Luna, webOSTV.js) not cancelled
- Large image/video assets loaded into memory
- `VirtualList` not used for long lists

**Fixes:**
```js
// Always clean up in useEffect
useEffect(() => {
  const req = webOS.service.request(...);
  return () => req.cancel(); // cleanup on unmount
}, []);

// Use VirtualList for any list > 20 items
import {VirtualList} from '@enact/sandstone/VirtualList';

// Lazy-load images
<img loading="lazy" src={thumbnailUrl} />
```

### Slow startup (>3 seconds to first paint)
**Likely causes:**
- Large bundle size (not code-split)
- Synchronous Luna API calls at boot
- Heavy initial render (too many components)
- Loading remote resources on startup

**Fixes:**
```js
// Code split with React.lazy
const DetailView = React.lazy(() => import('./views/DetailView'));

// Defer non-critical Luna calls
useEffect(() => {
  // Don't block initial render
  fetchSettings().then(setSettings);
}, []);

// Preconnect to remote resources
<link rel="preconnect" href="https://api.example.com" />
```

### Low frame rate / janky animation
**Likely causes:**
- CSS transitions on `width`/`height`/`top`/`left` (cause layout)
- JS-driven animation instead of CSS
- Too many DOM nodes visible at once

**Fixes:**
```less
// BAD — triggers layout
.panel { transition: width 0.3s; }

// GOOD — compositor only
.panel { transition: transform 0.3s; }
```

## Step 3 — webOS TV specific limits

| Metric | Target | Warning | Critical |
|---|---|---|---|
| App startup | < 2s | 2–4s | > 4s |
| CPU (idle) | < 5% | 5–15% | > 15% |
| CPU (active) | < 30% | 30–60% | > 60% |
| Memory RSS | < 80MB | 80–150MB | > 150MB |
| Frame rate | 60fps | 30–60fps | < 30fps |

LG TVs have less RAM and CPU than desktops — these limits are strict.
Flutter (when available) achieves ~50% better memory and 2x faster startup than React.

## Step 4 — Beanviser setup reminder

```bash
# Install Beanviser (part of webOS TV SDK)
# Download from: https://webostv.developer.lge.com/develop/tools/beanviser-introduction

# Connect to real TV
ares-setup-device  # register TV device
# Then launch Beanviser and select the device
```

Run Beanviser for **at least a few hours** of real usage to get meaningful data —
not just during development sessions.
