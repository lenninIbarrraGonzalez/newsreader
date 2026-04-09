<div align="center">

# 📺 TV News Reader

**A native news reader app for LG Smart TVs — built with Enact + Sandstone**

[![Platform](https://img.shields.io/badge/platform-webOS%20TV-a50034?style=flat-square)](https://webostv.developer.lge.com/)
[![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)](./newsreader/appinfo.json)
[![React](https://img.shields.io/badge/React-18.2-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Enact](https://img.shields.io/badge/Enact-4.9.5-4b5563?style=flat-square)](https://enactjs.com/)
[![Node](https://img.shields.io/badge/Node.js-18-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](./LICENSE)

</div>

---

## Overview

**TV News Reader** (`com.lgtv.newsreader`) is a webOS TV application that aggregates news from multiple RSS sources and presents them in a clean, TV-optimized interface. Fully navigable via remote control — no mouse or keyboard required.

The app uses a parallel multi-proxy fetch strategy to reliably load RSS feeds on LG TVs (including webOS Luna HTTP service fallback), caches feeds for 5 minutes to reduce network usage, and supports saving articles as favorites stored locally on the device.

---

## Screenshot

![TV News Reader — Sources Screen](docs/screenshot.png)

---

## Features

- **7 curated news sources** — BBC, Reddit, NASA, Ars Technica, The Guardian
- **Full remote control navigation** via Enact Spotlight focus management
- **Article detail view** with image, description, and full-text extraction
- **Teleprompter mode** — auto-scrolling article reader with adjustable speed
- **Favorites system** — save up to 100 articles locally (localStorage)
- **Smart caching** — RSS feeds cached for 5 minutes to reduce network requests
- **Parallel fetch strategy** — Luna HTTP + direct + 3 CORS proxies via `Promise.any()`
- **Graceful error handling** — distinguishes timeout, offline, and parse failures
- **90%+ test coverage** enforced via Jest coverage thresholds

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18.2 + Enact 4.9.5 + Sandstone 2.9.6 |
| TV Navigation | Enact Spotlight (remote control focus) |
| State Management | React Context API + `useReducer` |
| Styling | LESS (CSS Modules) |
| Networking | Luna HTTP service + CORS proxies (`Promise.any`) |
| Data Parsing | Custom RSS parser with `DOMParser` |
| Storage | `localStorage` (favorites + feed cache) |
| Build Tool | Enact CLI 6.0 |
| Testing | Jest — 90% coverage threshold |
| Packaging | ares-package (webOS SDK) |

---

## Getting Started

### Prerequisites

- **Node.js 18** (recommended via `nvm`)
- **Enact CLI** installed globally:
  ```bash
  npm install -g @enact/cli
  ```
- **webOS SDK CLI tools** (`ares-*` commands) — [download here](https://webostv.developer.lge.com/develop/tools/cli-installation)

### Installation

```bash
git clone <repo-url>
cd videosLG/newsreader
npm install
```

### Development

```bash
# Start local dev server with hot reload (http://localhost:8080)
npm run serve

# Lint source files
npm run lint

# Run unit tests with coverage report
npm run test
```

---

## Build & Deploy

### Quick deploy (one command)

Packs, packages, installs, and launches the app on your registered TV:

```bash
cd newsreader
npm run deploy:tv
```

### Step-by-step manual deployment

```bash
# 1. Production build → dist/
npm run pack-p

# 2. Package into installable .ipk → build/
ares-package ./dist -o ./build

# 3. Install on TV (device must be registered as "myTV")
ares-install --device myTV ./build/com.lgtv.newsreader_1.0.0_all.ipk

# 4. Launch the app
ares-launch --device myTV com.lgtv.newsreader
```

### Register your TV device

Before deploying, register your LG TV in ares:

```bash
ares-setup-device
```

Follow the prompts to enter your TV's IP address and set the device name as `myTV` (or update `scripts/deploy-tv.sh` with your device name).

### nvm users

The deploy script automatically switches to Node 18:

```bash
# The deploy script runs:
nvm use 18
npm run deploy:tv
```

---

## Architecture

```
src/
├── App/              # Root component with error boundary
├── context/          # AppContext — global state (panel, article, navigation)
├── views/            # SourcesView · FeedView · DetailView · FavoritesView
├── components/       # NewsCard · TeleprompterScroller · FavoriteButton · ViewState
├── hooks/            # useFeed (RSS + cache) · useFavorites (localStorage)
├── services/         # rssParser · articleFetcher
├── utils/            # proxyFetch · feedCache · webOSFetch · urlValidator
└── data/             # sources.js — RSS feed definitions
```

**Key patterns:**

- **Parallel fetch** — 5 concurrent requests (Luna + direct + 3 CORS proxies). First success wins via `Promise.any()`. Designed for real webOS TV hardware where CORS restrictions and network latency are unpredictable.
- **Feed prefetch** — feeds are prefetched on app startup so the first source loads instantly.
- **Spotlight navigation** — every interactive element is wrapped for TV remote focus. Tab order and `5-way` key handling are explicit and tested.
- **Error classification** — network errors are classified (timeout / offline / parse failure) and shown to the user with specific messages.

---

## News Sources

| Source | Category | Feed |
|---|---|---|
| BBC World News | World | `feeds.bbci.co.uk/news/world/rss.xml` |
| BBC Technology | Tech | `feeds.bbci.co.uk/news/technology/rss.xml` |
| Reddit World News | Reddit | `reddit.com/r/worldnews/.rss` |
| Reddit Technology | Reddit | `reddit.com/r/technology/.rss` |
| NASA Breaking News | Science | `nasa.gov/rss/dyn/breaking_news.rss` |
| Ars Technica | Tech | `feeds.arstechnica.com/arstechnica/index` |
| The Guardian | World | `theguardian.com/world/rss` |

---

## App Info

| Field | Value |
|---|---|
| App ID | `com.lgtv.newsreader` |
| Version | `1.0.0` |
| Vendor | LGTVDev |
| Type | Web (webOS) |
| Entry | `index.html` |

---

## License

MIT © LGTVDev
