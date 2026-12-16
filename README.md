# Anormalm — Personal Website

The source for [anormalm.com](https://anormalm.com), a personal portfolio covering research, engineering projects, writing, interactive experiments, and CV highlights.

## Local development

```bash
npm install
npm run dev
```

## Production build

[MisGraph](https://misgraph.anormalm.com/) runs on its own subdomain. This site keeps the legacy paths working for existing bookmarks and downloads.
Visitors can run evaluations using their own model endpoint and API key.
See [MisGraph setup and deployment](docs/GROUNDLM.md).

```bash
npm run build
```

The build emits an `index.html` for every portfolio route, each with crawlable
content and its own title, description, social metadata, and canonical URL.
GitHub Pages serves these real directories instead of recovering known pages
through a 404 redirect. `robots.txt` and `sitemap.xml` are generated from the
shared route registry in `src/data/pages.js`. Unknown URLs keep an HTTP 404 and
display a useful Not Found page.

CV downloads are temporarily paused. The CV page shows “CV update in progress”;
`scripts/pause-cv.mjs` excludes both historical CV PDFs from published artifacts.
The source PDFs are retained for revision.

Run `npm run lint`, the existing test suites, `npm run test:interactions`, and `npm run test:pages`
after building. The Pages deployment runs all of these checks. The artifact
tests verify direct route serving, metadata, sitemap destinations, 404 behavior,
and the absence of downloadable CV PDFs.

Interaction regression tests cover canvas pixel-ratio resets, command-list scrolling,
hash navigation, pointer positioning utilities, and the overlay CSS contract. Before
publishing UI changes, also check in a browser: the cursor before/after scrolling
and inside dialogs; `/`, arrow keys, Tab, Escape, and the language-picker command;
direct `/#selected-work` visits and reloads; and Lab resizing on a high-DPI display.
The command palette uses a native modal dialog for focus containment. The site uses the native pointer, including inside native dialogs.

The site is built with React, Vite, Tailwind CSS, and Framer Motion. Pushes to `main` are deployed to GitHub Pages by the workflow in `.github/workflows/deploy.yml`.

## Presentation

The portfolio follows the [LLM UI Smells guide](https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb):
plain navigation, immediately readable copy, project and writing lists, and a flat
blue palette. `src/styles/portfolio.css` contains the shared presentation rules.
Automatic backdrop effects, custom cursors, decorative status indicators, and
numbered navigation are not mounted. The Geo games and Lab simulations retain
their controls, feedback, and meaningful motion. New interface strings belong in
all 32 locale catalogs.

## Visitor counts

The six-digit pixel counter in the homepage footer links to [the visitor dashboard](https://anormalm.com/visitors/). Both show the same rolling 90-day total, which can fall when older days expire. The counter refreshes every minute while visible. Dashes mean no count is available yet.

The dashboard at `/visitors` shows recorded visits by UTC day, 7-day and 30-day totals, a 30-day daily average, country totals over 90 days, and a CSV export. It is also linked from `/node` and the command palette. Like the existing signal archive, it exposes aggregate counts publicly; it is not an authenticated admin page.

The counter records at most one visit per browser per UTC day using a local daily flag and a cross-tab browser lock where supported. Returning on another day counts again. These are approximate browser-day counts, not unique people: privacy opt-outs, blocked storage, browser data deletion, and automated traffic affect the result. `/visitors`, `/node`, and local previews do not send counts. The dashboard's exclusion switch uses the same local privacy preference as `/privacy`.

The Worker at `anormalm-signal-archive.hulifan55555.chatgpt.site` stores only daily counts and coarse country/map regions in D1, retaining 90 days. `/api/signals` returns the map summary plus daily totals. Its origin must stay in `index.html`'s `connect-src` policy. Run `npm run test:visitors` with Node 24 for the SQLite integration and recorder tests. Backend source is published separately through Sites; GitHub Pages deploys the frontend.

## Languages

All 32 language catalogs live in `src/locales/`. Each JSON file maps the English source message to its translation. Vite loads only the selected catalog; visitors stay on anormalm.com. For example, `/cv?lang=fr-FR` selects French and `/cv?lang=zh-CN` selects Simplified Chinese. Underscore aliases such as `en_US` are also accepted and normalized to `en-US`.

An explicit URL language takes priority, followed by the saved manual selection. Otherwise a country-only IP lookup selects an initial language, with English as the fallback. Only the language code is cached. See `src/lib/automaticLanguage.js` and the site's privacy page for the selection and data handling details.

When editing copy, update the matching key in every catalog. Preserve numbered placeholders such as `{0}` exactly. Keep proper names, project names, publication titles, code, and language-game sample phrases in their original form. The JSX runtime in `src/i18n/` translates visible text and accessibility labels while retaining component state and animation props; use `t()` explicitly for text composed outside JSX. Use `translate="no"` for protected text.

Run `npm run test:languages` before publishing. These checks verify locale selection, message coverage, and placeholders; they do not replace linguistic review. The catalogs are machine-assisted translations and remain editable for corrections. PDFs and external articles retain their original language.
