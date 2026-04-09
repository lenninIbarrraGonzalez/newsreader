---
name: webos-package
description: >
  Packages a webOS TV Enact app into an installable .ipk file using ares-package,
  validates appinfo.json, and diagnoses common packaging errors. Use this skill when
  the user wants to: package the app, create an IPK, build for TV, prepare for deployment,
  run ares-package, or gets a packaging error. Trigger for any "package", "IPK", "build
  for TV", "ares-package", or "prepare for store" request.
---

# webOS TV App Packaging

Builds the Enact app and packages it into a `.ipk` file ready for installation
on a webOS TV device or submission to the LG Content Store.

## The two-step process

```
1. npm run pack-p    →  builds optimized JS/CSS into ./dist/
2. ares-package      →  wraps ./dist/ into a .ipk file
```

## Step 1 — Production build

```bash
cd <app-directory>

# Production build (minified, optimized)
npm run pack-p

# Output: ./dist/ folder with:
#   index.html
#   <hashed>.js bundle
#   <hashed>.css
#   appinfo.json  (copied from root)
#   assets/
```

Check build output — if bundle is > 5MB, consider code splitting.

## Step 2 — Validate appinfo.json

Before packaging, verify these required fields are present and correct:

```json
{
  "id": "com.mycompany.myapp",      // required — lowercase, dots only
  "version": "1.0.0",               // required — semver X.Y.Z
  "vendor": "My Company",           // required
  "type": "web",                    // required — always "web" for Enact
  "main": "index.html",             // required — entry point
  "title": "My App",                // required — shown on home screen
  "icon": "assets/icon.png",        // required — 80x80 PNG
  "largeIcon": "assets/largeIcon.png" // required — 130x130 PNG
}
```

**Common validation errors:**
- App ID contains uppercase or underscore → must be all lowercase with dots
- Version not semver → must be `X.Y.Z` format
- Icon file missing → create placeholder PNGs if needed
- `type` is missing or wrong → must be exactly `"web"`

## Step 3 — Run ares-package

```bash
# Basic packaging
ares-package ./dist

# With JS Service included
ares-package ./dist --service ./services

# Output: <app-id>_<version>_all.ipk in current directory
# Example: com.mycompany.myapp_1.0.0_all.ipk
```

For a project with both app and service:
```bash
ares-package ./dist --service ./services --outdir ./build
```

## Step 4 — Verify the package

```bash
# List contents of the IPK
dpkg-deb -c com.mycompany.myapp_1.0.0_all.ipk

# Extract and inspect
mkdir ipk-contents && dpkg-deb -x com.mycompany.myapp_1.0.0_all.ipk ipk-contents/
ls ipk-contents/usr/palm/applications/com.mycompany.myapp/
```

## Common packaging errors and fixes

| Error | Cause | Fix |
|---|---|---|
| `Invalid app id` | Uppercase or bad chars in ID | Use only lowercase letters, digits, dots |
| `Missing required field` | appinfo.json incomplete | Add the missing field |
| `Icon not found` | Icon path wrong | Check icon path is relative to dist/ |
| `Version format error` | Wrong version format | Use `1.0.0` not `1.0` |
| `Service not found` | Wrong services path | Check `--service` path exists |
| `ares-package not found` | CLI not installed | `npm install -g @webos-tools/cli` |

## Package size optimization

```bash
# Check bundle size
npx source-map-explorer dist/*.js

# Analyze with webpack-bundle-analyzer
npx webpack-bundle-analyzer dist/stats.json
```

Target: keep `.ipk` under **20MB** for store submission.

Tips to reduce size:
- Import only needed Sandstone components (tree-shaking is automatic with Enact CLI)
- Use `React.lazy()` for routes not needed at startup
- Compress images with `imagemin`
- Remove unused localization files

## packageinfo.json (when using JS Service)

Required at the app root when bundling a service:

```json
{
  "id": "com.mycompany.myapp",
  "version": "1.0.0",
  "app": "com.mycompany.myapp",
  "services": ["com.mycompany.myapp.service"]
}
```
