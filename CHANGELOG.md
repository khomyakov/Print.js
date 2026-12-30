# Changelog

## 2.0.0 (unreleased)

First release of Print.ts, published under `@khomyakov/print-ts`. All changes below are relative to `print-js` 1.6.0.

### Breaking changes

- Renamed the project to Print.ts and the package to `@khomyakov/print-ts`. Update your `package.json` and import paths.
- Targeted ES2020 browsers. Internet Explorer and browsers released before ~2020 are no longer supported.
- Bundlers now resolve the ES module build, so `import * as printJS from '@khomyakov/print-ts'` no longer returns a callable function. Use `import printTS from '@khomyakov/print-ts'` (or `import { printJS } from '@khomyakov/print-ts'`) instead.
- Changed default DOM IDs for `printTS()` to `frameId: 'printTS'` and `#printTS-Modal`. Calling `printJS()` (`import { printJS }` or `window.printJS`) or passing `frameId: 'printJS'` keeps the legacy `'printJS'` and `#printJS-Modal` IDs for full backwards compatibility.
- Printed HTML elements now keep their borders, box shadows, and text decorations because the default `targetStyles` work properly. Because those styles are inlined, they override rules passed in `css` or `style` unless those rules use `!important`. Pass `targetStyles: []` to restore the old output.
- Added an `exports` map to `package.json`. You can still import the package root, `dist/print`, and files in `dist/`, but direct imports from `src/` are no longer exposed.
- Renamed the source map from `print.map` to `print.js.map`.
- Removed Bower support (`bower.json`).

### Added

- Added `printTS` as the main function (default export, named export, and `window.printTS`), while keeping `printJS` (`import { printJS }` and `window.printJS`) and `#printJS-Modal` working for backwards compatibility.
- Added `footer` and `footerStyle` options, working just like `header` and `headerStyle`.
- Added `frameRemoveDelay` to keep the hidden print iframe around for a set number of milliseconds after the print dialog closes.
- Added `header` support for `raw-html` prints.
- Added an ES module build (`dist/print.mjs`).
- Generated TypeScript type declarations from source for both `import` and `require()`.

### Fixed

- Fixed `targetStyles` matching so it copies every CSS property whose name contains one of the configured substrings (previously only `'*'` had any effect).
- Fixed `ignoreElements` when given a single ID string instead of an array (previously it accidentally stripped every element without an ID).
- Allowed base64 PDFs to include a data URL prefix such as `data:application/pdf;base64,`.
- Fixed PDF printing in Firefox 110 and newer.
- Fixed print jobs getting canceled if you click the page or move the mouse during the second before the print dialog opens.
- Stopped broken images from hanging print jobs forever: image prints now call `onError`, and HTML prints skip the broken image and carry on.
- Forced `loading="lazy"` images inside printed HTML elements to load before opening the print dialog.
- Closed the loading modal and ran `onLoadingEnd` when the target element doesn't exist or options are invalid.
- Released internal PDF blob URLs when the print iframe is removed so they don't leak memory.
- Fixed printing the same `blob:` URL more than once when `showModal` or `onLoadingStart` is set. Previously `print-js` 1.6 revoked the caller's blob URL after the first print; revoke it yourself when you're done with it.
- Stopped calling `onPrintDialogClose` when a PDF fails to load, since no print dialog was opened.

### Changed

- Made printing large HTML elements with `scanStyles` several times faster.
- Added a 1-second delay after content loads before opening the print dialog.
- Shrank the minified UMD bundle by about 20% compared to building the same code with the old toolchain.
- Rewrote the library in TypeScript and moved building, testing, linting, and formatting to Bun 1.5 (replacing webpack, Babel, Karma, and Standard).
