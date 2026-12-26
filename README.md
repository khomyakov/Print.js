# Print.js

[![CI](https://github.com/khomyakov/Print.js/actions/workflows/ci.yml/badge.svg)](https://github.com/khomyakov/Print.js/actions/workflows/ci.yml)
[![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen.svg)](https://github.com/khomyakov/Print.js/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@khomyakov/print-js.svg)](https://www.npmjs.com/package/@khomyakov/print-js)
[![License: MIT](https://img.shields.io/badge/license-MIT-brightgreen.svg)](LICENSE)

Print a PDF, an image, a table of JSON data or one element of your page, without leaving it.

One function, `printJS()`, prepares the document in a hidden frame and opens the browser's print dialog. The library is written in TypeScript, works as an ES module or a script tag, and has no dependencies. If you use `print-js` 1.6 now, see [how to upgrade](#upgrade-from-print-js-16).

**[Documentation and live examples](https://khomyakov.github.io/Print.js/)**

[![The documentation page, with a delivery note that can be printed on its own](docs/screenshot.png)](https://khomyakov.github.io/Print.js/)

## Install

```bash
npm install @khomyakov/print-js
```

```js
import printJS from '@khomyakov/print-js'
```

Or load it with a script tag, which defines `window.printJS`:

```html
<script src="https://cdn.jsdelivr.net/npm/@khomyakov/print-js@2/dist/print.js"></script>
```

If you use `showModal`, also load `@khomyakov/print-js/dist/print.css`.

The library runs in browsers that support ES2020: Chrome and Edge 80, Firefox 74, Safari 13.1, or later.

## Use

```js
// A PDF. Relative addresses start at the root of the site.
printJS('/files/report.pdf')

// An element of the page, by id
printJS('invoice', 'html')

// Images
printJS({ printable: ['/images/1.jpg', '/images/2.jpg'], type: 'image', header: 'Photos' })

// JSON data as a table. Values are inserted as HTML, so escape untrusted text.
printJS({
  printable: [{ name: 'Ann', address: { city: 'Oslo' } }],
  type: 'json',
  properties: [
    { field: 'name', displayName: 'Name' },
    { field: 'address.city', displayName: 'City' }
  ]
})

// HTML that is not on the page
printJS({ printable: '<h1>Shelf 14</h1>', type: 'raw-html', style: 'h1 { font-size: 72pt }' })
```

## Options

### What to print

| Option | Default | What it does |
| --- | --- | --- |
| `printable` | required | Address of a PDF or image, id of an element or the element itself, array of objects, or HTML string. Images also accept a list. |
| `type` | `'pdf'` | `'pdf'`, `'html'`, `'image'`, `'json'` or `'raw-html'`. |
| `base64` | `false` | The PDF in `printable` is base64 data. |
| `documentTitle` | `'Document'` | Title of the printed document, which browsers show in the page header. Not used for PDFs. |
| `ignoreElements` | `[]` | Id, or list of ids, of elements to leave out when printing an element. |

### Header and footer

| Option | Default | What it does |
| --- | --- | --- |
| `header` | none | Text or HTML above the content. Not used for PDFs. |
| `headerStyle` | `'font-weight: 300;'` | Inline CSS of a text header. |
| `footer` | none | Text or HTML below the content. It appears once, at the end. Not used for PDFs. |
| `footerStyle` | `'font-weight: 300;'` | Inline CSS of a text footer. |

### Styles

| Option | Default | What it does |
| --- | --- | --- |
| `scanStyles` | `true` | Copy the styles of a printed element from the page. Turn it off when you use `css` or `style` instead. |
| `targetStyles` | `['border', 'box', 'break', 'text-decoration']` | Copy every style whose name contains one of these values. `['*']` copies all styles. |
| `targetStyle` | `['clear', 'display', 'width', 'min-width', 'height', 'min-height', 'max-height']` | Copy the styles with exactly these names. |
| `css` | none | Address, or list of addresses, of stylesheets to load in the printed document. Not used for PDFs. |
| `style` | none | CSS to add to the printed document. Not used for PDFs. |
| `maxWidth` | `800` | Maximum width in pixels of a printed element. Applies when `scanStyles` is on. |
| `font_size` | `'12pt'` | Font size of all text in a printed element. Applies when `scanStyles` is on. |
| `imageStyle` | `'max-width: 100%;'` | Inline CSS of each printed image. |

### JSON tables

| Option | Default | What it does |
| --- | --- | --- |
| `properties` | required for JSON | Fields to print: names, or objects with `field`, `displayName` and an optional `columnSize` such as `'20%'`. |
| `gridHeaderStyle` | `'font-weight: bold; padding: 5px; border: 1px solid #dddddd;'` | Inline CSS of the header cells. |
| `gridStyle` | `'border: 1px solid lightgray; margin-bottom: -1px;'` | Inline CSS of the data cells. |
| `repeatTableHeader` | `true` | Repeat the table header on every page. |

### Loading and callbacks

| Option | Default | What it does |
| --- | --- | --- |
| `showModal` | `false` | Cover the page with a message while the document loads. Needs `print.css`. |
| `modalMessage` | `'Retrieving Document...'` | Text of that message. |
| `onLoadingStart` | none | Called when loading starts. |
| `onLoadingEnd` | none | Called when the document is ready to print, or failed to load. |
| `onPrintDialogClose` | none | Called when the page is active again after the print dialog. It does not tell you whether the user printed. |
| `onError` | throws the error | Called with the error, for example when an image to print does not load. For a PDF that fails to load, also with the `XMLHttpRequest`. |
| `frameId` | `'printJS'` | Id of the hidden frame that holds the printed document. |
| `frameRemoveDelay` | none | Milliseconds to keep that frame after the dialog closes. Helps with Chrome's `--kiosk-printing` mode. |

These options from version 1 are still accepted but have no effect: `fallbackPrintable`, `font`, `honorColor`, `honorMarginPadding`, `onIncompatibleBrowser` and `onPdfOpen`.

## Compared with print-js 1.6.0

Version 2.0.0 of `@khomyakov/print-js`, measured against `print-js` 1.6.0.

### Size

| | print-js 1.6.0 | Version 2.0.0 |
| --- | --- | --- |
| `dist/print.js`, for script tags | 38.7 kB, 9.0 kB gzipped | 10.9 kB, 4.5 kB gzipped |
| Added to an app by webpack, minified | 14.3 kB, 4.7 kB gzipped | 10.2 kB, 4.1 kB gzipped |
| `dist/print.css` | 2.2 kB, 0.7 kB gzipped | 1.1 kB, 0.5 kB gzipped |
| npm package, unpacked | 128 kB | 163 kB, with two source maps |
| Runtime dependencies | none | none |

Version 1.6.0 ships `print.js` unminified, so the webpack row is the fairer comparison of code size.

### Time until the document is ready to print

| | print-js 1.6.0 | Version 2.0.0 |
| --- | --- | --- |
| Element, table of 200 rows | 315 ms | 74 ms |
| The same element with `targetStyles: []` | 320 ms | 26 ms |
| The same element with `targetStyles: ['*']` | 986 ms | 370 ms |
| Image, 43 kB | 513 ms | 14 ms |
| PDF, 90 kB | 25 ms | 25 ms |
| JSON table, 10,000 rows | about 75 ms | about 75 ms |
| Wait before the print dialog opens | none | 1 s |

Version 2 waits one second after the document is ready before it opens the print dialog. So although it prepares documents faster, the dialog still appears 0.4 to 1 second later than in 1.6.0 in these tests.

Times are medians of 11 first prints in Chromium 159 on a 4-core Linux server, with the print dialog replaced by an empty function. Your times will differ, but the ratios for the element prints were similar in a second test that alternated both versions on one page. Both versions made the same markup for the same styles.

### Features

| | print-js 1.6.0 | Version 2.0.0 |
| --- | --- | --- |
| Module formats | UMD | UMD and ES module |
| Browsers | built as ES5, for old browsers too | ES2020: from about 2020 |
| Borders, shadows and underlines of a printed element | only with `targetStyles: ['*']` | kept by default |
| `footer` and `frameRemoveDelay` options | no | yes |
| `header` for raw HTML | ignored | yes |
| `ignoreElements` with a single id | also drops elements without an id | works |
| Base64 PDF with a `data:` prefix | throws an error | works |
| Image that does not load | never prints, no error | calls `onError` |
| Element with an image that does not load | never prints | prints without the image |
| Element with an off-screen `loading="lazy"` image | never prints | works |
| `showModal` when the element does not exist | message stays open | message closes |
| Printing the same `blob:` address twice with `showModal` | fails the second time | works |

## Upgrade from print-js 1.6

Version 2 keeps the same function and options. Replace the package:

```bash
npm uninstall print-js
npm install @khomyakov/print-js
```

These are the changes that can affect you:

- Import from `@khomyakov/print-js`, with `import printJS from`, not `import * as printJS from`.
- Printed elements keep their borders, shadows and underlines. To print without them as before, pass `targetStyles: []`.
- Internet Explorer and browsers from before about 2020 are not supported.

The [changelog](CHANGELOG.md) lists everything.

## Contribute

Report bugs and suggest features in the [issue tracker](https://github.com/khomyakov/Print.js/issues). A small example that shows the problem helps a lot. For pull requests, please keep commits small, with clear messages, and keep the library lightweight.

### Set up

The library is written in TypeScript. [Bun](https://bun.com) 1.5 or later builds, tests, type checks, lints and formats it.

```bash
bun install
bun run build
```

The build writes these files to `dist`:

| File                        | Contents                                          |
| --------------------------- | ------------------------------------------------- |
| `print.js`                  | UMD bundle for script tags, `require()` and AMD   |
| `print.mjs`                 | ES module                                         |
| `print.css`                 | Styles of the loading modal                       |
| `print.d.ts`, `print.d.mts` | Type declarations for `require()` and `import`    |

### Tests

To run the unit tests, or run them with a coverage report:

```bash
bun run test
bun run coverage
```

The coverage run also writes `coverage/lcov.info`. It fails unless the tests cover every line and function in `src`, and so does CI.

To check types, code style and formatting:

```bash
bun run typecheck
bun run lint
```

`bun run format` fixes most style issues.

To manually test the library features:

```bash
bun run start
```

This serves `test/manual/index.html` at `http://localhost:8080/test/manual/` and rebuilds the library when a source file changes.

### Documentation

The documentation page is in `docs`. `bun run docs` serves it with live reload, and `bun run docs:build` writes it to `site`. GitHub Actions publishes it from the `master` branch.

## License

Released under the [MIT License](LICENSE). Based on [Print.js 1.6](https://github.com/crabbly/Print.js).
