---
name: pr-review
description: >
  Reviews pull requests for webOS TV / Enact projects, checking for performance issues,
  Spotlight navigation correctness, webOS compatibility, bundle size impact, and code
  quality. Use this skill when the user wants to: review a PR, check code before merge,
  validate a branch, review someone's Enact code, or asks "can you review this". Trigger
  for PR review, code review, merge request, or "review my changes" requests in this project.
---

# PR Review — webOS TV / Enact Project

Reviews pull requests with focus on TV-specific concerns: performance on constrained
hardware, Spotlight navigation, webOS compatibility, and Enact best practices.

## Step 1 — Get the diff

```bash
# Review current branch vs main
git diff main..HEAD

# Review staged changes
git diff --staged

# Review a specific PR (with gh CLI)
gh pr diff <PR-number>
gh pr view <PR-number>
```

## Step 2 — TV-specific checklist

Run through each category and note issues:

### Performance (critical on TV hardware)
```
[ ] No Array.map() on lists > 20 items — must use VirtualList
[ ] No animations on layout properties (left/top/width/height)
    → Use transform/opacity only
[ ] No synchronous Luna API calls that block the main thread
[ ] No large images loaded eagerly without lazy loading
[ ] No setInterval < 100ms polling intervals
[ ] React.memo() used on list item renderers
[ ] No unnecessary re-renders (check useCallback/useMemo usage)
```

### Spotlight / Remote navigation
```
[ ] All interactive elements are reachable by arrow keys
[ ] No focus dead-ends (element with no focusable neighbors)
[ ] Back/Escape key handled at every navigation level
[ ] Spotlight is not lost after async data loads
[ ] Modals/Popups use spotlightRestrict="self-only"
[ ] Initial focus on panel mount is explicit (defaultElement)
[ ] Custom components don't block Spotlight propagation
```

### webOS / Enact compatibility
```
[ ] No browser-only APIs used (no window.localStorage alternatives — use webOS DB8)
[ ] Luna API calls have proper error handling and cleanup in useEffect return
[ ] appinfo.json version bumped if this is a release PR
[ ] No Enyo imports (deprecated since webOS TV 4.5)
[ ] Sandstone components used instead of raw HTML for TV UI elements
[ ] No inline styles — CSS Modules (.module.less) used
```

### Security & quality
```
[ ] No API keys, tokens, or credentials committed
[ ] No console.log left in production code paths
[ ] No TODO/FIXME blocking the merge
[ ] Error states handled (loading, empty, error UI shown)
[ ] Component props validated where critical
```

## Step 3 — Format the review

Structure feedback as:

### Blocking issues (must fix before merge)
Critical bugs, security issues, or things that will break the app on TV.

### Suggestions (non-blocking)
Performance improvements, code quality, style consistency.

### Praise
What was done well — helps the author learn what to repeat.

## Step 4 — Example review output

```markdown
## PR Review: feat/channel-grid (#42)

### Blocking
- **[Performance]** `src/views/ChannelGrid.js:34` — Using `data.map()` to render
  312 channels. This will crash or freeze on older TV models. Replace with
  `VirtualList` from `@enact/sandstone/VirtualList`.

- **[Navigation]** `src/views/ChannelGrid.js:78` — No `onBack` handler on the Panel.
  The remote Back button will have no effect on this screen, trapping the user.

### Suggestions
- `src/components/ChannelCard.js:12` — Wrap with `React.memo()` since it renders
  inside a list and receives stable props. Will reduce re-renders on scroll.

- `src/App/App.js:55` — Luna subscription isn't cancelled in the useEffect cleanup.
  Add `return () => request.cancel()` to prevent memory leak on unmount.

### Looks good
- VirtualGridList usage in `CategoryRow.js` is correct — item sizing with `ri.scale()`
  for resolution independence is exactly right.
- Spotlight `spotlightId` anchoring in the detail panel is a clean pattern.
```

## Common Enact anti-patterns to flag

```jsx
// BAD — inline style on animated element
<div style={{left: pos + 'px', transition: 'left 0.3s'}}>

// GOOD
<div className={css.panel} style={{transform: `translateX(${pos}px)`}}>
```

```jsx
// BAD — raw list render
{channels.map(ch => <Item key={ch.id}>{ch.name}</Item>)}

// GOOD for 20+ items
<VirtualList dataSize={channels.length} itemRenderer={...} itemSize={ri.scale(156)} />
```

```jsx
// BAD — Luna subscription leak
useEffect(() => {
  webOS.service.request('...', {subscribe: true, onSuccess: cb});
}, []);

// GOOD
useEffect(() => {
  const req = webOS.service.request('...', {subscribe: true, onSuccess: cb});
  return () => req.cancel();
}, []);
```
