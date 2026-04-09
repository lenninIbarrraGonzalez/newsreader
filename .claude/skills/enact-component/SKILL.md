---
name: enact-component
description: >
  Creates Enact + Sandstone components for webOS TV apps with proper remote control
  navigation (Spotlight focus). Use this skill whenever the user wants to: add a new
  component, create a screen/view, build a list, card, button group, modal, or any UI
  element for a webOS TV app. Trigger also when the user asks "how do I make a X in
  Enact", "create a panel", "add navigation", or "build a TV UI component". Always use
  this for webOS/Enact UI work — don't generate components from scratch without it.
---

# Enact + Sandstone Component Generator

Generates TV-ready Enact components using the Sandstone library with proper
Spotlight (remote control focus) navigation built in.

## Core Sandstone components reference

| Component | Import | Use for |
|---|---|---|
| `Panel` + `Header` | `@enact/sandstone/Panels` | Screens / pages |
| `Item` | `@enact/sandstone/Item` | List rows, menu entries |
| `Button` | `@enact/sandstone/Button` | Actions |
| `Scroller` | `@enact/sandstone/Scroller` | Scrollable containers |
| `VirtualList` | `@enact/sandstone/VirtualList` | Long lists (perf-optimized) |
| `ImageItem` | `@enact/sandstone/ImageItem` | Cards with image + text |
| `PopupTabLayout` | `@enact/sandstone/PopupTabLayout` | Tab navigation popup |
| `Popup` | `@enact/sandstone/Popup` | Modal dialogs |
| `Slider` | `@enact/sandstone/Slider` | Range inputs |
| `Spinner` | `@enact/sandstone/Spinner` | Loading state |
| `ProgressBar` | `@enact/sandstone/ProgressBar` | Progress indicator |

## Step 1 — Understand what's needed

Ask (or infer from context):
1. What component type? (list, card grid, detail panel, settings screen, modal, etc.)
2. What data does it display?
3. Does it need to navigate to another panel on select?
4. Any special interaction (long press, hold, voice)?

## Step 2 — Generate the component

### Rules for all TV components:
- Always wrap focusable elements so Spotlight can reach them
- Use `VirtualList` instead of `Array.map` for lists longer than ~20 items
- Never use `onClick` — use `onPress` (or `onClick` only as fallback; `onKeyPress` for Enter key)
- Add `spotlightDisabled` to decorative/non-interactive elements
- Use CSS Modules (`.module.less`) for styles, never inline styles

### Basic Panel template:

```jsx
import {Panel, Header} from '@enact/sandstone/Panels';
import Item from '@enact/sandstone/Item';
import Scroller from '@enact/sandstone/Scroller';

const MyView = ({onNavigate}) => (
  <Panel>
    <Header title="My Screen" />
    <Scroller>
      <Item onClick={onNavigate}>Go to Detail</Item>
    </Scroller>
  </Panel>
);

export default MyView;
```

### VirtualList template (for long data lists):

```jsx
import {VirtualList} from '@enact/sandstone/VirtualList';
import Item from '@enact/sandstone/Item';
import ri from '@enact/ui/resolution';

const MyList = ({data, onSelect}) => (
  <VirtualList
    dataSize={data.length}
    itemRenderer={({index, ...rest}) => (
      <Item
        {...rest}
        onClick={() => onSelect(data[index])}
      >
        {data[index].title}
      </Item>
    )}
    itemSize={ri.scale(156)}
  />
);

export default MyList;
```

### ImageItem card grid template:

```jsx
import {VirtualGridList} from '@enact/sandstone/VirtualList';
import ImageItem from '@enact/sandstone/ImageItem';
import ri from '@enact/ui/resolution';

const CardGrid = ({items, onSelect}) => (
  <VirtualGridList
    dataSize={items.length}
    itemRenderer={({index, ...rest}) => (
      <ImageItem
        {...rest}
        src={items[index].thumbnail}
        onClick={() => onSelect(items[index])}
      >
        {items[index].title}
      </ImageItem>
    )}
    itemSize={{minWidth: ri.scale(400), minHeight: ri.scale(300)}}
  />
);

export default CardGrid;
```

### Modal/Popup template:

```jsx
import Popup from '@enact/sandstone/Popup';
import Button from '@enact/sandstone/Button';

const ConfirmModal = ({open, onConfirm, onClose, message}) => (
  <Popup
    open={open}
    onClose={onClose}
    title="Confirm"
    buttons={
      <>
        <Button onClick={onConfirm}>Yes</Button>
        <Button onClick={onClose}>Cancel</Button>
      </>
    }
  >
    {message}
  </Popup>
);

export default ConfirmModal;
```

## Step 3 — CSS Module template

Always create a companion `.module.less` file:

```less
// MyComponent.module.less
.container {
  padding: 40px;
}

.title {
  font-size: 2rem;
  color: @sand-text-color; // use Sandstone CSS vars
}
```

## Step 4 — Spotlight / focus tips

- First focusable element gets focus automatically when a Panel mounts
- Use `defaultElement` prop on `Panel` to specify which element gets initial focus
- For custom focus order use `spotlightId` + `Spotlight.focus('myId')`
- Test all navigation paths: up/down/left/right/back/enter with the simulator
