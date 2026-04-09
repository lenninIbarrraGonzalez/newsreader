---
name: lg-docs-lookup
description: >
  Queries the LG webOS TV official documentation using the lg-docs MCP server to answer
  questions about APIs, Luna services, Enact components, webOS specs, CLI tools, and
  platform features. Use this skill whenever the user asks anything about: webOS TV APIs,
  Luna service parameters, Enact/Sandstone docs, webOS platform versions, CLI commands,
  simulator/emulator usage, DRM/streaming specs, or any "how does X work in webOS".
  Always consult the MCP before answering from memory — the docs are fresher than training data.
---

# LG webOS TV Docs Lookup

Uses the `mcp__lg-docs` MCP server (212 pages, fresh daily) to answer questions
about webOS TV development with accurate, up-to-date official documentation.

## Available MCP tools

| Tool | When to use |
|---|---|
| `mcp__lg-docs__lg_search_docs` | Search by keyword across all docs |
| `mcp__lg-docs__lg_get_page` | Retrieve a full page when you have the path |
| `mcp__lg-docs__lg_list_sections` | See all doc sections available |
| `mcp__lg-docs__lg_get_stats` | Check freshness / total pages indexed |
| `mcp__lg-docs__lg_search_by_section` | Limit search to a specific section |

## How to answer a webOS question

1. **Search first** — use `lg_search_docs` with 2-3 relevant keywords
2. **Get full page** — if a result looks like the right page, use `lg_get_page` with its path
3. **Cite the source** — always include the URL from the result so the user can read more
4. **Be honest about gaps** — if the MCP returns no results, say so and suggest searching the forum (`/other` section) or the official site

## Search query tips

- Use dot-notation for APIs: `webOSTV.js`, `com.webos.service.audio`
- Use prefix wildcard for broad searches: `webostv*`
- Use quotes for phrases: `"launch lifecycle"`
- Combine terms: `appinfo.json required fields`

## Common lookup patterns

### "How do I use Luna service X?"
```
lg_search_docs(query="<service-name> luna service", limit=5)
```

### "What properties does appinfo.json support?"
```
lg_get_page(path="/develop/getting-started/app-template")
```

### "What webOS TV versions support feature X?"
```
lg_search_docs(query="<feature> supported version platform", limit=10)
```

### "What are the CLI commands?"
```
lg_get_page(path="/develop/tools/cli-dev-guide")
```

### "Is there a FAQ about X?"
```
lg_search_by_section(section="faq", query="<topic>")
```

## Doc sections

| Section | Content |
|---|---|
| `develop` | APIs, guides, tools, specs (141 pages — main reference) |
| `faq` | Common issues and solutions (14 pages) |
| `news` | Platform updates, Flutter news, new features (12 pages) |
| `more` | Legacy NetCast platform docs |
| `distribute` | App submission and store guidelines |

## After lookup — response format

Always structure your answer as:

1. **Direct answer** — the specific info requested
2. **Code example** — if applicable, show usage
3. **Source** — link to the doc page
4. **Related** — mention related APIs or caveats if relevant
