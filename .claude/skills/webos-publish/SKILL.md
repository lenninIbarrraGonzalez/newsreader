---
name: webos-publish
description: >
  Guides the process of submitting a webOS TV app to the LG Content Store for public
  distribution. Use this skill when the user wants to: publish the app, submit to the
  store, distribute to LG TVs, prepare store assets, understand the review process, or
  asks "how do I publish my webOS app". Trigger for store submission, LG Content Store,
  publish, distribute, or release to public requests.
---

# webOS TV App — LG Content Store Submission

Step-by-step guide for publishing a webOS TV app to the LG Content Store.

## Prerequisites checklist

```
[ ] LG Developer account at https://webostv.developer.lge.com
[ ] App tested on real LG TV hardware
[ ] App passes performance targets (startup < 3s, memory < 150MB)
[ ] All required store assets prepared (see below)
[ ] appinfo.json version bumped from any previous submission
[ ] No hardcoded dev/test URLs, credentials, or debug logs
[ ] App complies with LG Content Store guidelines
```

## Required store assets

| Asset | Size | Format | Notes |
|---|---|---|---|
| App icon | 80×80 px | PNG | No transparency on border |
| Large icon | 130×130 px | PNG | Used on home screen |
| Thumbnail | 384×216 px | PNG/JPG | App store listing |
| Screenshots | 1280×720 px | PNG/JPG | Min 1, max 5 |
| Banner image | 1920×720 px | PNG/JPG | Optional, used for featured |

## appinfo.json — store-required fields

```json
{
  "id": "com.mycompany.myapp",
  "version": "1.0.0",
  "vendor": "My Company Name",
  "type": "web",
  "main": "index.html",
  "title": "My App Title",
  "icon": "assets/icon.png",
  "largeIcon": "assets/largeIcon.png",
  "iconColor": "#1a1a2e",
  "splashBackground": "#1a1a2e",
  "resolution": "1920x1080",
  "description": "Short description for store listing",
  "bgColor": "#000000"
}
```

## Submission steps

### 1. Build final IPK
```bash
# Bump version in appinfo.json and package.json first
npm version patch  # or minor / major

npm run pack-p
ares-package ./dist -o ./release
# Creates: ./release/com.mycompany.myapp_X.Y.Z_all.ipk
```

### 2. Self-QA before submission

Run through this checklist on a real TV:
```
[ ] App launches in < 3 seconds
[ ] No crash on launch or during normal use
[ ] Remote navigation covers all screens
[ ] Back button works on every screen
[ ] App closes cleanly (no zombie processes)
[ ] Localization works (if multi-language)
[ ] No visible console errors in ares-inspect
[ ] Memory stays stable during extended use (use Beanviser)
[ ] No hardcoded API keys or secrets in bundle
```

### 3. Submit via Developer Portal

1. Go to [https://webostv.developer.lge.com](https://webostv.developer.lge.com)
2. Sign in → **My Apps** → **Register App**
3. Fill in app metadata (title, description, category, age rating)
4. Upload the `.ipk` file
5. Upload store assets (icon, screenshots, thumbnail)
6. Set supported countries/regions
7. Submit for review

### 4. Review timeline

- Initial review: typically **5–10 business days**
- LG may request fixes — respond within 30 days or submission is withdrawn
- Once approved, app appears in LG Content Store globally (or selected regions)

## App categories available

- Video
- Music
- Games
- Sports
- News
- Lifestyle
- Education
- Information
- Communication
- Utility

## Version update submission

For updates to an existing app:
1. Increment `version` in `appinfo.json` (must be higher than live version)
2. Build new IPK
3. In Developer Portal → My Apps → select app → **Update**
4. Upload new IPK + update release notes
5. Submit — review is typically faster for updates

## Common rejection reasons

| Reason | Fix |
|---|---|
| Crash on launch | Fix and retest on hardware |
| Missing icon/assets | Provide all required image assets |
| Version not incremented | Bump version before packaging |
| Misleading store description | Accurately describe app features |
| Broken remote navigation | Fix Spotlight focus issues |
| App accesses unauthorized APIs | Remove or document API usage |
| Hardcoded IP/credentials | Remove all dev artifacts |
