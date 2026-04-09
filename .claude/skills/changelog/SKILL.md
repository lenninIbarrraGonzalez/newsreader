---
name: changelog
description: >
  Generates a CHANGELOG.md from git commit history following Keep a Changelog format,
  grouped by version and commit type. Use this skill when the user wants to: generate
  a changelog, update release notes, document what changed in a version, prepare store
  release notes, or asks "what changed since last release". Trigger for changelog,
  release notes, version history, or "what's new" requests.
---

# Changelog Generator

Generates a `CHANGELOG.md` from git history using Keep a Changelog format.
Also produces store-ready release notes for the LG Content Store submission.

## Step 1 — Get commit history

```bash
# All commits since last tag
git log $(git describe --tags --abbrev=0)..HEAD --oneline --no-merges

# Between two tags
git log v1.0.0..v1.1.0 --oneline --no-merges

# With full messages
git log $(git describe --tags --abbrev=0)..HEAD --pretty=format:"%h %s%n%b" --no-merges

# List existing tags
git tag --sort=-version:refname | head -10
```

## Step 2 — Group by category

Sort commits into these sections (skip empty sections):

| Section | Commit types |
|---|---|
| **Added** | `feat` |
| **Changed** | `refactor`, `perf`, `style` |
| **Fixed** | `fix` |
| **Removed** | commits that delete features |
| **Security** | security-related fixes |
| **Dependencies** | `chore(deps)` |

## Step 3 — Generate CHANGELOG.md entry

```markdown
## [1.1.0] — 2026-04-05

### Added
- Channel grid view with VirtualList for smooth scrolling through 200+ channels
- Network status banner via Luna watchNetwork subscription
- Settings panel with audio output selection

### Changed
- DetailView now lazy-loaded to improve startup time by 40%
- Improved Spotlight focus restoration after data refresh

### Fixed
- Remote back button not working from SettingsPanel (#12)
- Memory leak in Luna subscription not cancelled on unmount
- App crash on webOS TV 4.x when locale is Japanese

### Dependencies
- Upgraded @enact/sandstone from 2.8.1 to 2.9.6
```

## Step 4 — Full CHANGELOG.md structure

```markdown
# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] — 2026-04-05
...

## [1.0.0] — 2026-03-01
### Added
- Initial release
- Multi-panel navigation with Enact Sandstone
- Luna Settings service integration
```

## Step 5 — Store release notes (LG Content Store)

The Content Store requires a short plain-text release note (max ~500 chars).
Generate from the changelog:

```
Version 1.1.0

New: Channel grid with smooth scrolling, network status indicator, settings panel
Improved: 40% faster startup, better remote navigation
Fixed: Back button issue, memory leak on app close

Requires webOS TV 4.0 or later.
```

## Tag the release

```bash
# After updating CHANGELOG.md and appinfo.json version:
git add CHANGELOG.md appinfo.json package.json
git commit -m "chore(release): bump version to 1.1.0"
git tag -a v1.1.0 -m "Release 1.1.0"
git push && git push --tags
```
