---
name: luna-service
description: >
  Scaffolds a Node.js JS Service for webOS TV that registers on the Luna Bus to access
  device hardware and OS APIs (audio, network, settings, camera, DB, etc.).
  Use this skill when the user wants to: create a background service, access Luna APIs,
  read device settings, use the webOS database, control audio/video from a service,
  communicate between app and service, or asks "how do I access hardware on webOS".
  Trigger whenever Luna Bus, JS Service, LS2, or webos-service is mentioned.
---

# webOS TV — JS Service (Luna Bus)

Creates a complete Node.js JS Service that registers on the Luna Bus, enabling
your app to access webOS system APIs (settings, audio, network, DB8, etc.).

## Luna Bus basics

- The Luna Bus (LS2) is webOS's IPC system — all system API calls go through it
- JS Services run as Node.js processes, registered on the bus by URI: `<app-id>.service`
- Your web app calls the service via `webOSTV.js` → `webOS.service.request()`
- Services can also call **built-in Luna services** (e.g. `luna://com.webos.service.audio`)

## Step 1 — Collect info

Ask (or infer):
1. **Service purpose** — what will the service do? (e.g. read settings, control audio, poll network)
2. **App ID** — must match the parent app (e.g. `com.mycompany.myapp`)
3. **Methods to expose** — list of method names the web app will call

## Step 2 — Generate service files

Create under `services/` in the app root:

### services/package.json
```json
{
  "name": "<app-id>.service",
  "version": "1.0.0",
  "description": "webOS TV JS Service",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {
    "webos-service": "^1.1.3"
  }
}
```

### services/services.json
```json
{
  "id": "<app-id>.service",
  "description": "<description>",
  "engine": "nodejs",
  "executable": "index.js",
  "commands": [
    {
      "name": "hello"
    }
  ]
}
```

### services/index.js (template with common patterns)
```js
'use strict';
const Service = require('webos-service');

const service = new Service('<app-id>.service');

// ── Simple method ──────────────────────────────────────────────
service.register('hello', (message) => {
  const name = message.payload.name || 'World';
  message.respond({
    returnValue: true,
    greeting: `Hello, ${name}!`
  });
});

// ── Call a built-in Luna service ───────────────────────────────
service.register('getSystemSettings', (message) => {
  service.call('luna://com.webos.service.settings/getSystemSettings', {
    keys: ['localeInfo']
  }, (response) => {
    if (response.payload.returnValue) {
      message.respond({
        returnValue: true,
        settings: response.payload.settings
      });
    } else {
      message.respond({
        returnValue: false,
        errorText: response.payload.errorText
      });
    }
  });
});

// ── Subscription (push updates to the app) ────────────────────
service.register('watchNetwork', (message) => {
  const subscription = service.subscribe(
    'luna://com.webos.service.connectionmanager/getStatus',
    {subscribe: true}
  );

  subscription.on('response', (response) => {
    message.respond({
      returnValue: true,
      isConnected: response.payload.isInternetConnectionAvailable
    });
  });

  message.on('cancel', () => {
    subscription.cancel();
  });
});
```

## Step 3 — Calling the service from the web app

Add this to your Enact component or App.js:

```js
import webOS from '@enact/webos/webOS';

// One-time call
const callService = () => {
  webOS.service.request('<app-id>.service', {
    method: 'hello',
    parameters: {name: 'LG TV'},
    onSuccess: (res) => console.log('Response:', res.greeting),
    onFailure: (err) => console.error('Error:', err)
  });
};

// Subscription (receives updates)
const subscribe = () => {
  webOS.service.request('<app-id>.service', {
    method: 'watchNetwork',
    parameters: {},
    subscribe: true,
    onSuccess: (res) => console.log('Network:', res.isConnected),
    onFailure: (err) => console.error('Error:', err)
  });
};
```

## Common built-in Luna service URIs

| Service | URI | Purpose |
|---|---|---|
| Settings | `luna://com.webos.service.settings/getSystemSettings` | locale, language, country |
| Audio | `luna://com.webos.service.audio/getVolume` | volume level |
| Network | `luna://com.webos.service.connectionmanager/getStatus` | wifi/ethernet status |
| App Manager | `luna://com.webos.applicationManager/launch` | launch another app |
| Device Info | `luna://com.webos.service.tv.systemproperty/getSystemInfo` | model, firmware |
| DB8 | `luna://com.webos.mediadb/put` | store key-value data |

## Step 4 — packageinfo.json update

Make sure the root `packageinfo.json` includes the service:

```json
{
  "id": "<app-id>",
  "version": "1.0.0",
  "app": "<app-id>",
  "services": ["<app-id>.service"]
}
```

## Notes

- Services only run while the app is in the foreground (unless you use ActivityManager)
- Node.js version depends on webOS TV version: webOS TV 6+ uses Node.js 12.x
- Always call `message.respond()` — failing to do so leaks resources
