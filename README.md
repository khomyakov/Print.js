# Print.ts

[![CI](https://github.com/khomyakov/Print.ts/actions/workflows/ci.yml/badge.svg)](https://github.com/khomyakov/Print.ts/actions/workflows/ci.yml)
[![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen.svg)](https://github.com/khomyakov/Print.ts/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@khomyakov/print-ts.svg)](https://www.npmjs.com/package/@khomyakov/print-ts)
[![License: MIT](https://img.shields.io/badge/license-MIT-brightgreen.svg)](LICENSE)

Print PDFs, images, HTML elements, or JSON tables straight from the browser without leaving the page.

You call a single function, `printTS()`, which prepares your content in a hidden iframe and opens the browser's print dialog. It's written in TypeScript with zero runtime dependencies, and works both as an ES module and via a plain `<script>` tag. `printJS()` is also kept as a compatible alias (`window.printJS` and `import { printJS }`). Already using `print-js` 1.6? Check out the [upgrade guide](#upgrading-from-print-js-16).

**[Documentation and live examples](https://khomyakov.github.io/Print.ts/)**

[![Print.ts documentation page showing a printable delivery note demo](docs/assets/screenshot.png)](https://khomyakov.github.io/Print.ts/)

## Installation

```bash
npm install @khomyakov/print-ts
```

```js
import printTS from '@khomyakov/print-ts'
```

Prefer a `<script>` tag? Load it from a CDN to expose `window.printTS` (and `window.printJS` for compatibility):

```html
<script src="https://cdn.jsdelivr.net/npm/@khomyakov/print-ts@2/dist/print.js"></script>
```

If you enable the loading overlay (`showModal: true`), include `@khomyakov/print-ts/dist/print.css` as well.

Requires a browser with ES2020 support (Chrome 80+, Edge 80+, Firefox 74+, Safari 13.1+).

## Usage

```js
// Print a PDF (relative paths resolve from the site root)
printTS('/files/report.pdf')

// Print a page element by its ID
printTS('invoice', 'html')

// Print one or more images
printTS({ printable: ['/images/1.jpg', '/images/2.jpg'], type: 'image', header: 'Photos' })

// Print JSON data as a table (values are rendered as HTML, so escape untrusted input)
printTS({
  printable: [{ name: 'Ann', address: { city: 'Oslo' } }],
  type: 'json',
  properties: [
    { field: 'name', displayName: 'Name' },
    { field: 'address.city', displayName: 'City' }
  ]
})

// Print a raw HTML string
printTS({ printable: '<h1>Shelf 14</h1>', type: 'raw-html', style: 'h1 { font-size: 72pt }' })
```

## Options

### What to print

| Option | Default | What it does |
| --- | --- | --- |
| `printable` | required | URL of a PDF or image (images also accept an array of URLs), a DOM element or its ID, an array of objects, or an HTML string. |
| `type` | `'pdf'` | Type of content to print: `'pdf'`, `'html'`, `'image'`, `'json'`, or `'raw-html'`. |
| `base64` | `false` | Set to `true` when `printable` holds a base64-encoded PDF. |
| `documentTitle` | `'Document'` | Title set on the printed document, which browsers typically display in the page header. Ignored for PDFs. |
| `ignoreElements` | `[]` | An element ID, or array of IDs, to leave out when printing HTML. |

### Header and footer

| Option | Default | What it does |
| --- | --- | --- |
| `header` | none | Plain text or HTML placed above the printed content. Ignored for PDFs. |
| `headerStyle` | `'font-weight: 300;'` | Inline CSS applied to a plain-text header. |
| `footer` | none | Plain text or HTML placed once at the very end of the printed content. Ignored for PDFs. |
| `footerStyle` | `'font-weight: 300;'` | Inline CSS applied to a plain-text footer. |

### Styles

| Option | Default | What it does |
| --- | --- | --- |
| `scanStyles` | `true` | Copies computed styles from the page when printing an HTML element. Turn this off if you're providing your own styles via `css` or `style`. |
| `targetStyles` | `['border', 'box', 'break', 'text-decoration']` | Copies any CSS property whose name contains one of these substrings. Pass `['*']` to copy all styles. |
| `targetStyle` | `['clear', 'display', 'width', 'min-width', 'height', 'min-height', 'max-height']` | Copies CSS properties that match these exact names. |
| `css` | none | URL (or array of URLs) of stylesheets to load in the printed document. Ignored for PDFs. |
| `style` | none | Custom CSS string injected into the printed document. Ignored for PDFs. |
| `maxWidth` | `800` | Maximum width in pixels for printed HTML content. Only applies when `scanStyles` is enabled. |
| `font_size` | `'12pt'` | Base font size for printed HTML content. Only applies when `scanStyles` is enabled. |
| `imageStyle` | `'max-width: 100%;'` | Inline CSS applied to each printed image. |

### JSON tables

| Option | Default | What it does |
| --- | --- | --- |
| `properties` | required for JSON | Columns to print: field names, or objects with `field`, `displayName`, and an optional `columnSize` (such as `'20%'`). |
| `gridHeaderStyle` | `'font-weight: bold; padding: 5px; border: 1px solid #dddddd;'` | Inline CSS for the table header cells. |
| `gridStyle` | `'border: 1px solid lightgray; margin-bottom: -1px;'` | Inline CSS for the table data cells. |
| `repeatTableHeader` | `true` | Repeats the table header row at the top of every printed page. |

### Loading and callbacks

| Option | Default | What it does |
| --- | --- | --- |
| `showModal` | `false` | Shows a full-page loading overlay (`#printTS-Modal`, or `#printJS-Modal` when called via `printJS()` or with `frameId: 'printJS'`) while the document prepares. Requires `print.css`. |
| `modalMessage` | `'Retrieving Document...'` | Text displayed inside the loading overlay. |
| `onLoadingStart` | none | Runs when the document starts loading. |
| `onLoadingEnd` | none | Runs once the document is ready to print, or if loading fails. |
| `onPrintDialogClose` | none | Runs when focus returns to the page after the print dialog closes. Browsers don't report whether the user actually printed or canceled. |
| `onError` | throws the error | Called when something fails, such as an image that can't be loaded. When a PDF request fails, the `XMLHttpRequest` is passed as the second argument. |
| `frameId` | `'printTS'` | ID given to the hidden iframe that renders the printed document. Defaults to `'printJS'` when called via `printJS()`. |
| `frameRemoveDelay` | none | Milliseconds to wait before removing the hidden iframe after the dialog closes. Helpful for Chrome's `--kiosk-printing` mode. |

For backwards compatibility, these version 1 options are still accepted without error, though they no longer have any effect: `fallbackPrintable`, `font`, `honorColor`, `honorMarginPadding`, `onIncompatibleBrowser`, and `onPdfOpen`.

## How it compares to print-js 1.6.0

Here's how `@khomyakov/print-ts` 2.0.0 stacks up against `print-js` 1.6.0.

### Bundle size

| | print-js 1.6.0 | Version 2.0.0 |
| --- | --- | --- |
| `dist/print.js` (for `<script>` tags) | 38.7 kB (9.0 kB gzip) | 10.9 kB (4.5 kB gzip) |
| Added to a webpack bundle (minified) | 14.3 kB (4.7 kB gzip) | 10.2 kB (4.1 kB gzip) |
| `dist/print.css` | 2.2 kB (0.7 kB gzip) | 1.1 kB (0.5 kB gzip) |
| Unpacked npm package | 128 kB | 163 kB (includes two source maps) |
| Runtime dependencies | None | None |

Because 1.6.0 ships `print.js` unminified, the webpack row is the fairer comparison of actual code size.

### Time to prepare the document

| | print-js 1.6.0 | Version 2.0.0 |
| --- | --- | --- |
| HTML element (200-row table) | 315 ms | 74 ms |
| Same element with `targetStyles: []` | 320 ms | 26 ms |
| Same element with `targetStyles: ['*']` | 986 ms | 370 ms |
| Image (43 kB) | 513 ms | 14 ms |
| PDF (90 kB) | 25 ms | 25 ms |
| JSON table (10,000 rows) | ~75 ms | ~75 ms |
| Delay before opening the print dialog | None | 1 s |

Version 2 intentionally waits 1 second after the document finishes loading before opening the print dialog. Even though preparing the document is much faster, the dialog opens 0.4 to 1 second later than in 1.6.0 in these tests.

Numbers are medians of 11 cold runs in Chromium 159 on a 4-core Linux machine, with the print dialog stubbed out. Your exact timings will vary, though a second test alternating both versions on the same page showed similar speedups for HTML printing. Both versions generated identical markup for the same style settings.

### Features and fixes

| | print-js 1.6.0 | Version 2.0.0 |
| --- | --- | --- |
| Module formats | UMD only | UMD and ES module |
| Browser support | Compiled to ES5 (legacy browsers included) | ES2020 (browsers from ~2020 onward) |
| Element borders, shadows, and underlines | Only copied with `targetStyles: ['*']` | Preserved by default |
| `footer` and `frameRemoveDelay` options | No | Yes |
| `header` option for `raw-html` | Ignored | Supported |
| `ignoreElements` with a single ID | Accidentally drops elements without an ID | Works properly |
| Base64 PDF with a `data:` prefix | Throws an error | Works |
| Broken image (`type: 'image'`) | Hangs silently | Calls `onError` |
| Broken image inside an HTML element | Hangs forever | Prints without the broken image |
| Off-screen `loading="lazy"` image in an HTML element | Hangs forever | Loads and prints |
| `showModal` when target element doesn't exist | Modal stays stuck open | Modal closes cleanly |
| Printing the same `blob:` URL twice with `showModal` | Fails on the second print | Works |

## Upgrading from print-js 1.6

All options stay the same, and `printJS()` keeps working alongside the new `printTS()` function. Start by swapping the package:

```bash
npm uninstall print-js
npm install @khomyakov/print-ts
```

A few changes to watch out for when migrating:

- Import `printTS` as the default export (`import printTS from '@khomyakov/print-ts'`), not `import * as printJS`. Need the legacy `'printJS'` iframe and `'printJS-Modal'` IDs? Use `import { printJS } from '@khomyakov/print-ts'`, `window.printJS`, or pass `frameId: 'printJS'`.
- Printed HTML elements now keep their borders, shadows, and underlines by default. Pass `targetStyles: []` if you want the old output.
- Internet Explorer and browsers released before ~2020 are no longer supported.

See the [changelog](CHANGELOG.md) for the complete list of changes.

## Contributing

Found a bug or have a feature request? Open an issue in the [issue tracker](https://github.com/khomyakov/Print.ts/issues) (a small reproduction always helps). For pull requests, please keep commits small with clear messages, and help keep the library lightweight.

### Local setup

The codebase is written in TypeScript and uses [Bun](https://bun.com) 1.5 or newer for building, testing, type-checking, linting, and formatting.

```bash
bun install
bun run build
```

Building outputs these files into `dist/`:

| File | Contents |
| --- | --- |
| `print.js` | UMD bundle for `<script>` tags, `require()`, and AMD |
| `print.mjs` | ES module bundle |
| `print.css` | Stylesheet for the loading modal |
| `print.d.ts`, `print.d.mts` | TypeScript declarations for `require()` and `import` |

### Tests and checks

Run the unit tests or generate a coverage report:

```bash
bun run test
bun run coverage
```

Running with coverage also writes `coverage/lcov.info`. Both the local coverage script and CI require 100% line and function coverage across `src/`.

Check types, linting, and formatting:

```bash
bun run typecheck
bun run lint
```

Run `bun run format` to fix most formatting and lint issues automatically.

To test changes interactively in a browser:

```bash
bun run start
```

This serves `test/manual/index.html` at `http://localhost:8080/test/manual/` and rebuilds the library automatically whenever a source file changes.

### Documentation site

The docs site lives in `docs/`. Run `bun run docs` to preview it locally with live reload, or `bun run docs:build` to build it into `site/`. GitHub Actions deploys it automatically from the `master` branch.

## License

MIT licensed. See [LICENSE](LICENSE). Forked from [Print.js 1.6](https://github.com/crabbly/Print.js).
