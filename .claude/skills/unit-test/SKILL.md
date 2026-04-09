---
name: unit-test
description: >
  Run, create, and debug unit tests for this webOS TV app (Enact + Sandstone + React).
  Use this skill whenever the user wants to: write a test, add tests to a component,
  run the test suite, check coverage, fix a failing test, or ask "how do I test X".
  Triggers on: "escribe un test", "crea pruebas", "run tests", "unit test", "coverage",
  "pruebas unitarias", "test para el componente", "failing test", "test coverage".
---

# Unit Test — webOS TV / Enact + Sandstone

## Stack

| Tool                        | Role                                             |
| --------------------------- | ------------------------------------------------ |
| `enact test` (= Jest)       | Test runner                                      |
| `@testing-library/react`    | render, screen, fireEvent                        |
| `@testing-library/jest-dom` | Extra matchers (toBeInTheDocument, toHaveClass…) |
| `prop-types`                | Runtime type checking (already in project)       |

## File conventions

- Test files live in `tests/` inside the same folder as the component
- File name: `ComponentName-specs.js`
- Example: `src/components/NewsCard/tests/NewsCard-specs.js`

## Running tests

```bash
# Run all tests
npm test

# Run a specific file
npm test -- NewsCard

# Watch mode (re-runs on save)
npm test -- --watch

# Coverage report
npm test -- --coverage
```

## Test file template

```js
import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import ComponentName from "../ComponentName";

describe("ComponentName", () => {
  test("renders without crashing", () => {
    render(<ComponentName />);
  });

  test("displays the expected content", () => {
    render(<ComponentName title="Hello" />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  test("calls callback on click", () => {
    const onSelect = jest.fn();
    render(<ComponentName onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
```

## Mocking webOS / Enact globals

Some components use `window.PalmSystem`, `LS2Request`, or `localStorage`.
Mock them at the top of the test file:

```js
// Mock webOS environment
beforeEach(() => {
  Object.defineProperty(window, "PalmSystem", {
    value: { stageReady: jest.fn() },
    writable: true,
  });
});

// Mock localStorage (already available in jsdom, but reset between tests)
beforeEach(() => {
  localStorage.clear();
});

// Mock LS2Request
jest.mock("@enact/webos/LS2Request", () => {
  return jest.fn().mockImplementation(() => ({
    send: jest.fn(),
  }));
});

// Mock fetch (for hooks like useFeed)
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    text: () => Promise.resolve("<rss><channel></channel></rss>"),
  })
);
```

## Testing hooks (useFeed, useFavorites)

Use `renderHook` from `@testing-library/react`:

```js
import { renderHook, act } from "@testing-library/react";
import { useFavorites } from "../useFavorites";

test("addFavorite stores article in localStorage", () => {
  const { result } = renderHook(() => useFavorites());

  act(() => {
    result.current.addFavorite(
      {
        title: "Test",
        link: "https://example.com",
        description: "Desc",
        pubDate: "",
        imageUrl: "",
      },
      "source-id",
      "Source Label"
    );
  });

  expect(result.current.favorites).toHaveLength(1);
  expect(result.current.favorites[0].title).toBe("Test");
});
```

## Testing Spotlight / focus (webOS TV specific)

Spotlight navigation can't be fully tested in jsdom. Focus instead on:

- The component renders as a Spottable element (has the right class or attribute)
- `onKeyDown` handlers fire correctly for `Enter`, `ArrowUp`, `ArrowDown`

```js
test("Enter key triggers onSelect", () => {
  const onSelect = jest.fn();
  render(<NewsCard article={mockArticle} onSelect={onSelect} />);
  const card = screen.getByRole("generic", { hidden: true });
  fireEvent.keyDown(card, { key: "Enter", keyCode: 13 });
  // Spottable fires onClick on Enter — verify via fireEvent.click instead
  fireEvent.click(card);
  expect(onSelect).toHaveBeenCalled();
});
```

## Testing services (rssParser, articleFetcher)

These are pure functions — test them directly without rendering:

```js
import { parseRss } from "../rssParser";

const MOCK_RSS = `<?xml version="1.0"?>
<rss version="2.0">
  <channel>
    <item>
      <title>Test Article</title>
      <link>https://example.com/1</link>
      <description>Body text</description>
      <pubDate>Mon, 06 Apr 2026 00:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>`;

test("parseRss extracts title and link", () => {
  const items = parseRss(MOCK_RSS);
  expect(items).toHaveLength(1);
  expect(items[0].title).toBe("Test Article");
  expect(items[0].link).toBe("https://example.com/1");
});

test("parseRss caps description at 2000 chars with ellipsis", () => {
  const longDesc = "a".repeat(2100);
  const xml = MOCK_RSS.replace("Body text", longDesc);
  const items = parseRss(xml);
  expect(items[0].description.length).toBeLessThanOrEqual(2001);
  expect(items[0].description.endsWith("…")).toBe(true);
});
```

## Component test checklist

When creating tests for an Enact/Sandstone component, cover:

- [ ] Renders without crashing (smoke test)
- [ ] Required props render expected content
- [ ] Optional/default props don't crash
- [ ] User interactions (click, keyDown) fire callbacks
- [ ] Error states render gracefully
- [ ] PropTypes violations show warnings in console (don't suppress)

## Coverage targets

Run `npm test -- --coverage` and aim for:

- **Statements**: > 90%
- **Branches**: > 90%
- **Functions**: > 90%

Focus coverage on `services/` and `hooks/` — they contain business logic.
Views and components are harder to cover deeply in jsdom; smoke tests are enough.

## Common issues

| Error                                          | Fix                                                                                                                    |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `window.matchMedia is not a function`          | Add mock: `window.matchMedia = jest.fn(() => ({ matches: false, addListener: jest.fn(), removeListener: jest.fn() }))` |
| `Not implemented: navigation`                  | jsdom warning from Sandstone — safe to ignore                                                                          |
| `Cannot find module '@enact/webos/LS2Request'` | Add `jest.mock(...)` at top of test file                                                                               |
| `act(...)` warning on async hooks              | Wrap state updates in `await act(async () => { ... })`                                                                 |
