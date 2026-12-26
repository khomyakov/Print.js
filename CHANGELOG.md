# Changelog

## 2.0.0 (unreleased)

The first release of this fork of [crabbly/Print.js](https://github.com/crabbly/Print.js). It is published as `@khomyakov/print-js`. Changes are relative to version 1.6.0 of the original `print-js` package.

### Breaking changes

- The package is called `@khomyakov/print-js`. Replace `print-js` in your `package.json` and imports.
- The library is built for browsers that support ES2020. Internet Explorer and other browsers from before about 2020 can no longer run it.
- Bundlers now load an ES module build, so `import * as printJS from '@khomyakov/print-js'` no longer gives a callable function. Use `import printJS from '@khomyakov/print-js'`.
- HTML prints keep borders, box shadows and text decorations, because the default `targetStyles` now work. These styles are inlined, so they win over rules passed in `css` or `style` unless those rules use `!important`. Pass `targetStyles: []` to get the previous output.
- The package has an `exports` map. The package itself, `dist/print` and the files in `dist/` can be imported, but files in `src` can't.
- The source map is called `print.js.map` instead of `print.map`.
- The Bower manifest is gone.

### Added

- `footer` and `footerStyle` options, which work like `header` and `headerStyle`.
- `frameRemoveDelay` option, which keeps the print frame for the given number of milliseconds after the print dialog closes.
- `header` for the `raw-html` type.
- ES module build in `dist/print.mjs`.
- Type declarations generated from the TypeScript sources, for both `import` and `require()`.

### Fixed

- `targetStyles` matches every style whose name contains one of the values. Before, only `'*'` had an effect.
- `ignoreElements` accepts a single id. Before, a string left out every element without an id.
- Base64 PDFs can start with a data URL prefix such as `data:application/pdf;base64,`.
- PDF printing works in Firefox 110 and later.
- Clicking the page or moving the mouse in the second before the print dialog opens no longer cancels the print.
- An image that does not load no longer blocks the print forever. Image prints call `onError`, other prints go on without the image.
- Images with `loading="lazy"` in a printed element are loaded before printing.
- The loading modal closes and `onLoadingEnd` runs when the element to print does not exist or the options are invalid.
- The memory of a printed PDF is released when its frame is removed.
- A `blob:` address passed as `printable` can be printed more than once. Before, it was revoked after the first print when `showModal` or `onLoadingStart` was set. Revoke it yourself when you are done with it.
- `onPrintDialogClose` is no longer called when a PDF fails to load, because no dialog opened.

### Changed

- Printing large elements with `scanStyles` starts several times faster.
- The print dialog opens one second after the content has loaded.
- The minified UMD bundle is about 20% smaller than a build of the same sources with the previous toolchain.
- The sources are written in TypeScript. Bun 1.5 builds, tests, lints and formats them, in place of webpack, Babel, Karma and Standard.
