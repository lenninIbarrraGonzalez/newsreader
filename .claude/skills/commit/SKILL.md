---
name: commit
description: >
  Creates well-structured git commits following Conventional Commits format, tailored
  for webOS TV / Enact projects. Use this skill when the user wants to: commit changes,
  create a git commit, save progress, or asks "commit this". Trigger for any commit,
  "save changes", "git commit", or "checkpoint" request. Always stage and commit with
  a descriptive message that explains the why, not just the what.
---

# Git Commit — webOS TV Project

Creates semantic git commits following the Conventional Commits specification,
with context relevant to webOS TV / Enact development.

## Commit format

```
<type>(<scope>): <short description>

[optional body — explain WHY, not WHAT]

[optional footer — breaking changes, issue refs]
```

## Types

| Type | When to use |
|---|---|
| `feat` | New feature, component, screen, or capability |
| `fix` | Bug fix (focus, crash, rendering, navigation) |
| `perf` | Performance improvement (startup time, memory) |
| `refactor` | Code restructure without behavior change |
| `style` | CSS/LESS changes, visual tweaks |
| `test` | Adding or fixing tests |
| `chore` | Build config, deps, tooling, packaging |
| `docs` | README, inline comments, JSDoc |
| `ci` | CI/CD pipeline changes |

## Scopes for this project

Use the scope to indicate what part of the app changed:

| Scope | Meaning |
|---|---|
| `app` | Root App component |
| `ui` | Sandstone/Enact UI components |
| `nav` | Navigation / Spotlight focus |
| `service` | JS Service / Luna Bus |
| `api` | External API calls |
| `media` | Video/audio playback |
| `i18n` | Localization |
| `build` | Packaging, ares-* CLI |
| `deps` | Dependency updates |

## Step 1 — Review staged changes

```bash
git diff --staged
git status
```

Read the diff carefully before writing the message. The commit message should explain
**why** the change was made, not repeat what the diff already shows.

## Step 2 — Stage relevant files

```bash
# Stage specific files (preferred — avoid accidental secrets)
git add src/views/MainView.js src/components/MyCard.js

# Never blindly: git add .
# Check .gitignore includes: node_modules/, dist/, build/, *.ipk
```

## Step 3 — Write and execute the commit

```bash
git commit -m "$(cat <<'EOF'
feat(ui): add VirtualList for channel grid with Spotlight nav

Replaced static Array.map render with VirtualList to handle 200+
channels without performance degradation on TV hardware. Spotlight
focus is preserved across scroll position changes.

Fixes remote navigation getting stuck at list boundary.
EOF
)"
```

## Examples for webOS TV context

**New screen:**
```
feat(ui): add SettingsPanel with audio and display options
```

**Fix Spotlight:**
```
fix(nav): restore focus to selected item after data refresh

VirtualList was losing Spotlight position on re-render when
new channel data loaded. Now stores and restores spotlightId.
```

**Performance:**
```
perf(app): lazy-load DetailView to reduce startup bundle by 40%

Initial bundle was 8MB causing 4s startup on older TV models.
React.lazy splits DetailView into a separate chunk loaded only
when user navigates to it.
```

**Service:**
```
feat(service): add Luna watchNetwork subscription for offline banner
```

**Build:**
```
chore(build): add deploy:tv npm script for one-command deployment
```

## Step 4 — Verify

```bash
git log --oneline -5
git show --stat HEAD
```
