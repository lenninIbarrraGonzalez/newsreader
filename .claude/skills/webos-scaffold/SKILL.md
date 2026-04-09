---
name: webos-scaffold
description: >
  Generates the complete base structure for a webOS TV app using Enact + Sandstone.
  Use this skill IMMEDIATELY whenever the user wants to: create a new LG TV app, scaffold
  a webOS project, start a new Enact app, initialize a webOS TV project, or asks "how do
  I start a webOS app". Also trigger when the user mentions starting a new TV app, creating
  an LG app from scratch, or setting up Enact/Sandstone for webOS. Don't wait for the user
  to say "use scaffold" — if they want a new webOS project, invoke this skill.
---

# webOS TV App Scaffold — Enact + Sandstone

This skill creates a complete, production-ready base structure for a webOS TV app
using the Enact framework with the Sandstone UI library (the official LG TV component set).

## Step 1 — Collect project info

Ask the user for (or infer from context if already provided):

1. **App title** — Display name shown on the TV home screen (e.g. "My Fitness App")
2. **App ID** — Reverse-domain format required by webOS, e.g. `com.mycompany.myapp`.
   Must be lowercase, no spaces, no underscores at start.
3. **Template type** — Present these three options:
   - `basic` — Single-panel Enact/Sandstone app (recommended for starters)
   - `multipanel` — Multi-panel routing with Panels + Views (for complex nav flows)
   - `service` — Basic app + a Node.js JS Service on the Luna Bus (for hardware/OS access)
4. **Vendor name** — Company or developer name (e.g. "Acme Corp")

## Step 2 — Validate with LG docs (use mcp__lg-docs__lg_search_docs)

Before generating, quickly query the LG docs MCP to confirm the latest `appinfo.json`
required fields and supported webOS TV version. Search for: `appinfo.json required fields webOS TV`.
Use the result to make sure the generated files are spec-compliant.

## Step 3 — Generate the file structure

Create all files in the current working directory under a folder named after the app ID's
last segment (e.g. `com.acme.fitnessapp` → create folder `fitnessapp/`).

### Structure for ALL templates:

```
<appname>/
├── appinfo.json          ← webOS app manifest (REQUIRED)
├── package.json          ← Node/npm project config
├── index.html            ← Entry HTML (only for basic web apps, not Enact)
├── .gitignore
├── README.md
└── src/
    ├── index.js          ← Enact app entry point
    ├── App/
    │   ├── App.js        ← Root App component
    │   └── App.module.less
    └── views/
        └── MainView.js   ← Main screen component
```

For `multipanel` template, also add:
```
└── src/
    └── views/
        ├── MainView.js
        ├── DetailView.js
        └── SettingsView.js
```

For `service` template, also add:
```
├── services/
│   ├── package.json      ← JS Service Node config
│   ├── services.json     ← Luna bus service registration
│   └── index.js          ← Service entry point
```

### appinfo.json

```json
{
  "id": "<app-id>",
  "version": "1.0.0",
  "vendor": "<vendor-name>",
  "type": "web",
  "main": "index.html",
  "title": "<app-title>",
  "icon": "assets/icon.png",
  "largeIcon": "assets/largeIcon.png",
  "iconColor": "#202020",
  "splashBackground": "#202020",
  "disableBackHistoryAPI": false
}
```

### package.json

```json
{
  "name": "<app-id>",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "serve": "enact serve",
    "pack": "enact pack",
    "pack-p": "enact pack --production",
    "lint": "enact lint",
    "test": "enact test"
  },
  "dependencies": {
    "@enact/core": "^4.9.5",
    "@enact/i18n": "^4.9.5",
    "@enact/sandstone": "^2.9.6",
    "@enact/spotlight": "^4.9.5",
    "@enact/webos": "^4.9.5",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@enact/cli": "^6.0.0"
  },
  "enact": {
    "theme": "sandstone"
  }
}
```

### src/index.js

```js
import {render} from 'react-dom';
import App from './App/App';

const appElement = (<App />);

if (module.hot) {
  // In development, render app directly
  render(appElement, document.getElementById('root'));
} else {
  window.onload = () => render(appElement, document.getElementById('root'));
}
```

### src/App/App.js (basic template)

```js
import ThemeDecorator from '@enact/sandstone/ThemeDecorator';
import {Panel, Header} from '@enact/sandstone/Panels';

const App = () => (
  <Panel>
    <Header title="<app-title>" />
    <p>Welcome to <app-title></p>
  </Panel>
);

export default ThemeDecorator(App);
```

### src/App/App.js (multipanel template)

```js
import {useState} from 'react';
import ThemeDecorator from '@enact/sandstone/ThemeDecorator';
import Panels from '@enact/sandstone/Panels';
import MainView from '../views/MainView';
import DetailView from '../views/DetailView';

const App = () => {
  const [index, setIndex] = useState(0);

  return (
    <Panels index={index} onBack={() => setIndex(i => Math.max(0, i - 1))}>
      <MainView onNavigate={() => setIndex(1)} />
      <DetailView />
    </Panels>
  );
};

export default ThemeDecorator(App);
```

### services/services.json (service template only)

```json
{
  "id": "<app-id>.service",
  "description": "<app-title> background service",
  "engine": "nodejs",
  "executable": "index.js"
}
```

### services/index.js (service template only)

```js
const Service = require('webos-service');
const service = new Service('<app-id>.service');

service.register('hello', (message) => {
  message.respond({
    returnValue: true,
    message: 'Hello from JS Service!'
  });
});
```

## Step 4 — Post-generation instructions

After creating all files, print a clear **Next Steps** section:

```
## Next Steps

1. Install dependencies:
   cd <appname> && npm install

2. Start development server (in browser):
   npm run serve

3. Test in webOS TV Simulator:
   npm run pack
   ares-install --device simulator ./dist

4. Install on real TV (developer mode required):
   ares-install --device <tv-device-name> ./dist/<app-id>_1.0.0_all.ipk
   ares-launch --device <tv-device-name> <app-id>

5. Tools to install (if not already):
   npm install -g @enact/cli @webos-tools/cli
```

Also remind the user:
- Enable **Developer Mode** on the TV via the LG Content Store "Developer Mode" app
- Use `ares-setup-device` to register the TV device in the CLI
- Sandstone components list: https://enactjs.com/docs/modules/sandstone/ActionGuide/
