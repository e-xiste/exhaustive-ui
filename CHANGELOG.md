# Changelog

All notable changes to the `@exhaustive-ui/*` packages. They are released together under a single version. The major version follows the Angular major it supports.

Each version also has a [GitHub release](https://github.com/e-xiste/exhaustive-ui/releases). The [update guide](https://exhaustive-ui.com/migration/update) explains how to move between versions.

## 22.28.0 (2027-01-01)

### Features

- **docklayout:** new DockLayout component, a workspace whose panels the user arranges in tabs, splits, floating windows, edges and a maximized group, with the pointer, by touch or with the keyboard. The content of a panel is kept when it moves, an `iframe` included; the layout is plain JSON to save, restore or replace with a preset; panels can be opened on demand, marked as unsaved, refuse to close, or be locked; and the texts are translated in every language.

### Bug Fixes

- **locale:** Kyrgyz (`ky`): clearer CodeEditor texts ([#156](https://github.com/e-xiste/exhaustive-ui/pull/156), thanks [@Sukun088](https://github.com/Sukun088)).
- **locale:** Turkish (`tr`): native review of the CodeEditor texts ([#157](https://github.com/e-xiste/exhaustive-ui/pull/157), thanks [@bicakciberk](https://github.com/bicakciberk)).
- **locale:** Indonesian (`id`): six CodeEditor texts, on search and error messages, are easier to understand ([#159](https://github.com/e-xiste/exhaustive-ui/pull/159), thanks [@Reckbeg](https://github.com/Reckbeg)).
- **locale:** Thai (`th`): four CodeEditor texts say more precisely that lines wrap automatically and that an AI proposal is not used ([#152](https://github.com/e-xiste/exhaustive-ui/issues/152), thanks [@Thakonkert](https://github.com/Thakonkert)).

## 22.27.0 (2026-12-30)

### Features

- **codeeditor:** new CodeEditor component, a code editor for forms built on CodeMirror 6, an optional peer dependency loaded only when an editor is shown: JSON, SQL, TypeScript, JavaScript, HTML, CSS, Markdown or a language of your own, completion from a list, a function, a SQL schema or a JSON schema, JSON errors in the language of the user, your own synchronous or asynchronous validator, a problems panel, search and replace, formatting, and an AI assistant that proposes added and removed lines and writes nothing until the user applies them, as a single undo step. It works with `ngModel`, reactive forms, Signal Forms and FormField, and Escape then Tab leaves the editor.

### Bug Fixes

- **locale:** Kyrgyz (`ky`): the paginator labels read by screen readers now describe the page number field, the page list and the number of rows, instead of announcing a navigation ([#148](https://github.com/e-xiste/exhaustive-ui/pull/148), thanks [@Sukun088](https://github.com/Sukun088)).

## 22.26.1 (2026-12-30)

The Turkish translation is fully reviewed by a native speaker, and the DatePicker keeps the keyboard focus when changing month or year.

### Bug Fixes

- **datepicker:** PageUp and PageDown no longer lose the keyboard focus when the new month is shorter: from March 31, PageUp goes to the last day of February. Shift+PageUp and Shift+PageDown, which change the year, now keep the focus on the day too ([#146](https://github.com/e-xiste/exhaustive-ui/pull/146), thanks [@sekkarous](https://github.com/sekkarous)).
- **locale:** native review of Turkish (`tr`) in two parts, covering the whole file: labels that contain a name or a number are now complete sentences, the keyboard help of the Gantt and the Spreadsheet reads naturally, and password, remove, cancel and actions use the same words across the components ([#142](https://github.com/e-xiste/exhaustive-ui/pull/142), [#145](https://github.com/e-xiste/exhaustive-ui/pull/145), thanks [@sekkarous](https://github.com/sekkarous)).
- **locale:** Arabic (`ar`, `ar-TN`): native review of the Gantt texts, with natural terms for milestone and lag, correct gender agreement and texts for zero ([#138](https://github.com/e-xiste/exhaustive-ui/pull/138), thanks [@mohmad-dev](https://github.com/mohmad-dev)).
- **locale:** Kyrgyz (`ky`): the "no results" message and the password prompt use the same words as the rest of the file ([#143](https://github.com/e-xiste/exhaustive-ui/pull/143), thanks [@Sukun088](https://github.com/Sukun088)).

`tr` is now marked `reviewed-by-maintainer` in `review-status.json`.

## 22.26.0 (2026-12-29)

A new experimental `topLayer` option: dialogs, drawers and overlays shown in the browser top layer, above the page without `appendTo` or z-index.

### Features

- **config, overlay:** new experimental `topLayer` option. With `provideExhaustive({ topLayer: true })`, the overlay of Select, MultiSelect, AutoComplete, CascadeSelect, TreeSelect, Password, ColorPicker, Mention and DateRangePicker is shown in the browser top layer with the native Popover API (`popover="manual"`): it stays next to its target in the DOM, is no longer clipped by an `overflow` or `transform` ancestor and shows above the rest of the page, such as a Dialog or a component of another library, without `appendTo` or z-index; staying in place also keeps it usable inside a modal `<dialog>`. Its outside click, escape key and focus handling, its events and its enter and leave motion are unchanged. The option applies to the whole application, so that all the layered components stack the same way. It is off by default, and browsers without the Popover API keep the legacy behaviour; server-side rendering outputs the same popover markup as the browser. The Popover API is Baseline only since January 2025, so the option may still change in a minor release ([#114](https://github.com/e-xiste/exhaustive-ui/pull/114), thanks [@yelhouti](https://github.com/yelhouti)).
- **dialog, drawer:** with the `topLayer` option, Dialog, ConfirmDialog, DynamicDialog and Drawer are shown in the browser top layer: the component and its mask are wrapped in place in a native `<dialog>` opened with `showModal()`, or as a manual popover when not modal, so they show above the page and the dialogs opened before them without `appendTo` or z-index, and the rest of the page is inert while a modal one is open. Their escape key, which still closes only the topmost one, mask, focus handling, events and motion are unchanged; without `focusOnShow`, a modal one takes the focus itself. Server-side rendering and browsers without the Popover API keep the legacy behaviour. Popover, ConfirmPopup, Tooltip, Toast, the Image preview, the Galleria full screen and Tour are not in the top layer yet: opened from a modal Dialog or Drawer, they are hidden behind it ([#114](https://github.com/e-xiste/exhaustive-ui/pull/114), thanks [@yelhouti](https://github.com/yelhouti)).

### Bug Fixes

- **gantt:** in the menu that removes a dependency, a task name written in the other direction no longer moves the arrow between the two names ([#125](https://github.com/e-xiste/exhaustive-ui/pull/125), thanks [@younespuri](https://github.com/younespuri)).
- **utils:** searches and type-ahead ignore the invisible bidirectional formatting characters of a text, so a label with isolated names is still found by its first letter ([#125](https://github.com/e-xiste/exhaustive-ui/pull/125)).
- **treemap:** two different nodes no longer get the same key when one of their keys contains a backslash ([#140](https://github.com/e-xiste/exhaustive-ui/pull/140)).

## 22.25.1 (2026-12-28)

Seven translations reviewed by native speakers.

### Bug Fixes

- **locale:** native review of Traditional Chinese (`zh-TW`): Taiwan terminology throughout (週 for the week, 列/欄 for table rows and columns, 送出, 裁切), the same terms for redo and colours across the components, and fixed mistranslations such as "up one level" in the FileManager ([#129](https://github.com/e-xiste/exhaustive-ui/pull/129), thanks [@yrctw](https://github.com/yrctw)).
- **locale:** native review of Indonesian (`id`): 264 texts across the whole file, with natural wording, consistent terms for expand and collapse, records and tiles, and Yes/No for accept and reject ([#137](https://github.com/e-xiste/exhaustive-ui/pull/137), thanks [@getramaworks-ai](https://github.com/getramaworks-ai)).
- **locale:** Arabic (`ar`): clear, reject and upload used wrong or ambiguous words, count messages no longer break plural agreement, and dates are day/month/year ([#131](https://github.com/e-xiste/exhaustive-ui/pull/131), thanks [@mohmad-dev](https://github.com/mohmad-dev)).
- **locale:** Uzbek (`uz`), Russian (`ru`), Turkish (`tr`) and Kazakh (`kk`): screen-reader announcements phrased as states instead of commands, filter operators such as "starts with" and "ends with", Yes/No for accept and reject, and consistent Gantt terms ([#132](https://github.com/e-xiste/exhaustive-ui/pull/132), [#133](https://github.com/e-xiste/exhaustive-ui/pull/133), [#134](https://github.com/e-xiste/exhaustive-ui/pull/134), [#135](https://github.com/e-xiste/exhaustive-ui/pull/135), thanks [@johnprox](https://github.com/johnprox)).

`zh-TW` and `id` are now marked `reviewed-by-maintainer` in `review-status.json`.

## 22.25.0 (2026-12-26)

Bridges to the PivotGrid: open a Table's filtered rows or a Spreadsheet range in a pivot table, and copy a pivot back into a sheet with its formats.

### Features

- **table:** `toPivotSource()` gives the rows of the table, as filtered and sorted (or all of them, or the selection), as `data` and `fields` for a PivotGrid, with the headers of the columns, types read from the values and nested fields such as `customer.name`. The table does not load the PivotGrid.
- **spreadsheet:** `toPivotSource()` gives a range, the selection or the current region as records and fields with computed values, ISO dates and the uniform number format of each column; `showPivotAction` adds a "Summarize in a pivot table" item to the context menu that emits `pivotRequest`. The sheet does not load the PivotGrid. `setCells(ref, values, formats?)` writes a block of cells as one undo step.
- **pivotgrid:** `toCells()` gives the pivot as shown as rows of cells, the matrix of the Excel export, with the number format of each value through `withFormats`; `pivotSourceFromRows`, `pivotSourceFromCells` and `inferPivotSourceType` convert other records and cells.

## 22.24.0 (2026-12-24)

A new PivotGrid component: records summarized in a cross table with subtotals and grand totals, values shown as shares, a heat map, drill-down to the records, a field panel usable from the keyboard, virtualized rendering and an Excel export, with no dependency.

### Features

- **pivotgrid:** new PivotGrid component, a dependency-free pivot table: rows and columns grouped by fields with subtotals and grand totals, sums, averages, counts, distinct counts, minimums, maximums or custom aggregates, several values, values shown as shares, date grouping by year, quarter, month, week or day in the locale, filters by values, labels, totals and top N, sorting by label or by the values of a column, drill-down to the records, a heat map, a field panel with drag and drop and a keyboard equivalent for every move, an APG treegrid with virtualized rows and columns (100,000 records aggregated in about 200 ms), and an Excel export with merged headers. The aggregation engine is exported as a pure function, `computePivot`.
- **xlsx:** sheets accept `merges`, ranges of merged cells such as `A1:C1`.

## 22.23.0 (2026-12-19)

A new Gantt component: automatic scheduling on a working calendar, the critical path, a keyboard equivalent for every drag, 10,000 virtualized tasks, and PNG and Excel exports, with no dependency.

### Features

- **gantt:** new Gantt component, a dependency-free project planning chart: a task tree beside a timeline with summary tasks and milestones, the four dependency types with lags, automatic scheduling on a working calendar with the weekend of the locale and holidays, the critical path, drag, resize and progress snapped to working days with a keyboard equivalent for each, dependencies created by drag or from a dialog, undo and redo, day, week, month and quarter scales, rows and timeline virtualized for 10,000 tasks, and PNG and Excel exports. Its scheduling engine is exported on its own as `scheduleGantt`.

## 22.22.1 (2026-12-11)

### Bug Fixes

- **colorpicker, password:** the panel opens above the field when there is no room below it, as in Select. Both panels were absolutely positioned inside their overlay, which then measured a height of 0 and always opened below, past the bottom of the viewport ([#115](https://github.com/e-xiste/exhaustive-ui/pull/115), thanks [@yelhouti](https://github.com/yelhouti)).

## 22.22.0 (2026-12-10)

A new Spreadsheet component: formulas compatible with Excel, 100,000 rows, and files and clipboard that Excel and Google Sheets understand, with no dependency.

### Features

- **spreadsheet:** new Spreadsheet component, a keyboard-first spreadsheet with an Excel compatible formula engine (45 functions and custom ones, incremental recalculation, circular reference detection), a formula bar with suggestions, signature hints and colored references, two-axis virtualization for 100,000 rows, frozen panes, clipboard interoperability with Excel and Google Sheets, fill, undo and redo, a context menu, and .xlsx and .csv import and export. The xlsx entry point now writes formulas and frozen panes and reads workbooks with `readXlsx`.

## 22.21.1 (2026-12-10)

The first native reviews of the translations. Reviews of the other languages are welcome: each one has an [open issue](https://github.com/e-xiste/exhaustive-ui/issues?q=is%3Aissue+is%3Aopen+label%3Atranslation).

### Bug Fixes

- **locale:** native review of Simplified Chinese (`zh-CN`): the same terms for the filter operators, the sort order and one-time codes across the components, Monday as the first day of the week, and more natural wording in the Scheduler, FileManager, FormBuilder and ImageEditor texts ([#104](https://github.com/e-xiste/exhaustive-ui/pull/104), thanks [@lb1192176991-lab](https://github.com/lb1192176991-lab)).
- **locale:** native review of French (`fr`): the short name of July is "Juil" ([#107](https://github.com/e-xiste/exhaustive-ui/pull/107)).

`zh-CN` and `fr` are now marked `reviewed-by-maintainer` in `review-status.json`.

## 22.21.0 (2026-12-09)

An internationalization release: every text, date, number and layout of the library follows the language and the direction of the application. The [Internationalization guide](https://exhaustive-ui.com/guides/i18n) covers it, and its [Upgrading](https://exhaustive-ui.com/guides/i18n#upgrading) section lists the visible changes for existing applications.

### Features

- **i18n:** every component takes its texts from the translation and follows `Exhaustive.setTranslation()` live. Each component has its own section of the translation (`provideExhaustive({ translation: { treemap: { root: 'Tout' } } })`) and a `labels` input; nested sections are merged, not replaced. New `locale` option of `provideExhaustive`, and `injectTranslation`, `injectLabels`, `injectLocale` and `formatMessage` for application code.
- **i18n:** count texts are ICU messages with `plural`, `select` and `selectordinal`, following the plural rules of each language ("1 item selected", "2 files added"). The former singular keys are deprecated and still win when set.
- **date:** a `DateAdapter` in `@exhaustive-ui/core/date` converts the model values of the date components. The default `NativeDateAdapter` keeps `Date` values unchanged and can read and write ISO texts in the local or UTC zone (`provideNativeDateAdapter({ zone, valueType })`). The optional `LuxonDateAdapter` in `@exhaustive-ui/core/date/luxon` (`provideLuxonDateAdapter`, peer `luxon ^3.4.0`) shows dates stored in UTC in any IANA time zone. DatePicker, DateRangePicker, Scheduler, CalendarHeatmap, FormField, FormRenderer, Table filters, FilterBuilder, Chat, FileManager, the exports and StampDesigner use it.
- **date:** month and day names and the first day of the week come from `Intl` for the locale when the translation does not set them (English locales keep Sunday).
- **i18n:** text sorting uses `Intl.Collator` with numeric order ("item 2" before "item 10"), matching follows the case rules of the locale (Turkish i), and `provideExhaustive({ filterIgnoreAccents: true })` makes "e" find "é". File sizes and lists are formatted for the locale.
- **i18n:** every component works right-to-left: logical CSS properties, mirrored directional icons, ArrowLeft and ArrowRight swapped in keyboard navigation, user text isolated next to library text. New `isRtl` and `logicalArrowKey` helpers in `@exhaustive-ui/core/utils`.
- **i18n:** a shared `keyNames` group translates the key names of shortcut hints (`injectKeyNames`, `keyName`); the texts the Editor's Quill theme draws in CSS come from the `editor` section.
- **locale:** the 62 languages are complete (about 430 texts added to each) and checked in CI. `review-status.json` records which ones a native speaker has reviewed; all still need one, and reviews are welcome.

### Bug Fixes

- **locale:** `@exhaustive-ui/locale/js/<lang>.js` and `cjs/<lang>.js`, the imports the README documents, failed with `ERR_PACKAGE_PATH_NOT_EXPORTED`; they are now exported.
- **locale:** `ku` held Sorani in Arabic script; it is now Kurmanji in Latin script, which is what the code means. Applications that used it for Sorani should load `ckb`, whose week now starts on Saturday as in CLDR.
- **date:** in `fa-IR` and `ar-SA`, month and day names were Persian or Islamic for Gregorian dates; they are always Gregorian now.
- **date:** a date-only text in DateRangePicker and custom presets is local midnight instead of UTC midnight, which fixes ranges shifted by a day west of UTC.
- **rtl:** the TieredMenu mobile indent, the border of a left Drawer and the TreeTable toggle icon were wrong in right-to-left; expanded chevrons were rotated upside down.

### Upgrading

See the [Upgrading](https://exhaustive-ui.com/guides/i18n#upgrading) section of the guide. The main visible changes: English text fixes from plurals; in `fr-FR` and other locales without a translation of the names, weeks start on the locale's first day and names come from `Intl`; sorting without a configured locale uses `LOCALE_ID` instead of the browser locale; `ku` is Kurmanji; arrow keys swap in right-to-left pages.

### Tooling

- CI fails on an incomplete locale file, on hardcoded user-visible strings in the library (`pnpm i18n:audit:check`) and on new physical CSS properties (`pnpm rtl:check`).

### Documentation

- **docs:** an [Internationalization guide](https://exhaustive-ui.com/guides/i18n) (quick start, runtime language switch, component texts, plurals, dates and time zones with a UTC recipe, sorting and numbers, languages, contributing, API), a rewritten [right-to-left guide](https://exhaustive-ui.com/guides/rtl), and links from the component pages. Both are in `llms.txt` and the MCP server.

## 22.20.0 (2026-12-08)

### Features

- **treemap:** a more refined default style. Tiles have rounded corners and are separated by a gap drawn with a transparent border, so no background shows through; the leaves of a group take one step of shade each, toward the opposite of their text color so the contrast only grows (up to three steps, `tile.shadeStep`), and an open group is tinted with its color (`group.tint`) behind a header in the text color. The palette uses deeper and lighter steps of the primary color with white or dark text, and a hover brightens the tile (`tile.hoverFilter`). The tile color is now set through the `--p-treemap-tile-fill` custom property instead of an inline background. New `tile.borderRadius`, `tile.shadeStep`, `tile.hoverFilter`, `header.color` and `group.tint` design tokens in the four presets.
- **rating:** `ariaLabel` and `ariaLabelledBy` inputs; the host has the `radiogroup` role. An `aria-label` or `aria-labelledby` written on the element is kept when the inputs are not set.
- **selectbutton:** `ariaLabel` input, next to `ariaLabelledBy`, with the same fallback to the attributes of the element.

### Bug Fixes

- **chart:** the chart follows the size of its host, also with a `height`: a `ResizeObserver` on the host resizes it when a layout such as a DashboardGrid reflows, where Chart.js kept the first width (browser only, disconnected on destroy).
- **drawer:** Escape closes the drawer only when it is the topmost overlay, and no longer when it comes from a Dialog opened inside it. `onKeyDown()` is kept as a deprecated method.
- **scheduler:** slots go from `1.5rem` to `1.75rem` in the four presets, so that a slot meets the 24px target size of WCAG 2.2 with a 14px root font.
- **fileupload:** no `accept="undefined"` attribute when `accept` is not set.
- **diffviewer:** the line numbers of added and removed rows have their own `added.lineNumberColor` and `removed.lineNumberColor` tokens and reach a 4.5:1 contrast in light and dark mode in every preset.

### Documentation

- **docs:** a [dashboard demo](https://exhaustive-ui.com/demos/dashboard/), an e-commerce back office built only with ExhaustiveUI components (overview on a DashboardGrid, orders, inventory, customers, returns, suppliers, planning, reports, inbox, files, an AI assistant and settings), linked as "Demo" from the header and the footer and opening in a new tab.
- **docs:** every scrollable table of the docs can be reached with the keyboard.

## 22.19.0 (2026-12-07)

### Features

- **animatednumber:** new `AnimatedNumber` component (`p-animated-number`, also `p-animatednumber`), a number formatted with `Intl.NumberFormat` that animates its changes, with no dependency. `format` takes the `Intl.NumberFormat` options (currency, percent, unit, compact notation, fraction digits, `signDisplay`), `locale` defaults to the `LOCALE_ID` of the application, with `prefix` and `suffix`. `animation` `roll` slides each digit column to its new digit with CSS transforms, digits and symbols that appear or disappear grow and shrink so the width follows smoothly; `count` counts through rounded values in between while keeping the widest width; `none` shows the value at once. `duration`, `easing` (any CSS easing function) and `trend` (`auto`, `up`, `down`) for the direction of the roll; `animateOnVisible` waits until the number scrolls into view to animate from `from`; `trendColors` colors the number after an increase or a decrease; `onAnimationStart` and `onAnimationEnd` events. The animated digits are hidden from assistive technologies and a visually hidden text always holds the final value, announced through a polite live region with `announce`. The server renders the final value with tabular figures, and the animation is skipped when reduced motion is preferred. Theming through the new `animatednumber` design tokens in the four presets.
- **cookieconsent:** new `CookieConsent` component (`p-cookie-consent`, also `p-cookieconsent`) with the `CookieConsentService` and `provideCookieConsent()`, a consent banner for cookies and trackers with no dependency, no remote script and no network call. A `bar`, `box` or `modal` `layout` with three buttons of the same style and level, "Accept all", "Reject all" and "Customize", and a preferences dialog with one switch per category (none of the optional ones pre-ticked, required ones always on), expandable descriptions and a table of the services and cookies of each category. The choices are kept per category in a first-party cookie or `localStorage` with a `revision` (a new revision asks again) and `expiresInDays` (182 by default), and exposed as signals (`consent()`, `hasDecided()`, `record()` with the date, the method and an id for a proof of consent) with `acceptAll()`, `rejectAll()`, `save()`, `reset()` and `showPreferences()` to reopen them from a link. The `*pIfConsent` structural directive renders content only while its categories are granted, with an `else` template, and `<script type="text/plain" data-consent-category>` tags are made executable once granted; cookies listed by a refused category are deleted. An optional `googleConsentMode` mapping sets the Google consent mode v2 types to denied by default and updates them through `window.gtag` when it exists. `consentChange` and `firstConsent` outputs, `reopenButton`, `policyUrl`, a `message` template, texts through `labels` or the new `cookieConsent` key of the translation, and an `inline` mode for previews. The bar is a named region that never takes the focus, the box a non-modal dialog, the modal and the preferences modal dialogs that keep the focus and give it back; the saved choice is announced. Server-side rendering renders no banner. Theming through the new `cookieconsent` design tokens in the four presets.
- **emojipicker:** new `EmojiPicker` component (`p-emoji-picker`) that shows the emojis of the system fonts by category, with category tabs, a search by name, keyword and shortcode that ignores case and accents, a skin tone selector, frequently used emojis and a preview of the focused emoji; `emojiSelect` emits the emoji, the text to insert with the skin tone, its name and its shortcodes. The emojis, in 28 languages, come from `emojibase-data`, an MIT licensed optional peer dependency imported per locale in the browser only through `provideEmojiPicker({ loader: emojibase() })` from the new `@exhaustive-ui/core/emojipicker/emojibase` entry point, or from the application with the `data` input, without dependency. Only the visible rows are drawn, the emojis the device cannot draw are hidden (`hideUnsupported`), the skin tone and the frequently used emojis are remembered in the local storage (`storageKey`, SSR safe), and the grid follows the WAI-ARIA grid pattern with arrow keys, Home, End, Page Up and Page Down, a tab list with a roving focus, a skin tone radio group and an announced number of results; texts through `labels` or the new `emojiPicker` key of the translation, `emoji` and `empty` templates. Theming through the new `emojipicker` design tokens in the four presets.
- **diffviewer:** new `DiffViewer` component (`p-diff-viewer`, also `p-diffviewer`), a text and code diff with no dependency. It compares `oldValue` with `newValue` line by line with the Myers O(ND) algorithm, which falls back to anchoring the lines found once in each text past `maxEditLength` edits, so files of thousands of lines stay fast, then highlights the changed words or characters inside the modified lines (`inlineDiff`). A `split` view side by side, with `oldTitle` and `newTitle` as column headers, or a `unified` view, line numbers, wrapped or scrolling lines, `ignoreWhitespace` and `ignoreCase`, and a `json` mode that sorts the keys and pretty prints both documents before the comparison. Unchanged regions are collapsed with `contextLines` of context and buttons that show all their lines or `expandStep` more at the top or at the bottom; above `virtualScrollThreshold` rows only the visible rows are rendered. The header shows the added and removed counts, also exposed with the `stats`, `hunks` and `diff` signals, and buttons to the previous and next change. Optional syntax highlighting through a `highlighter`, such as `highlightJs(() => import('highlight.js/lib/common'))` from the Markdown entry, read as tokens and rendered by Angular, never as HTML, with colors from design tokens. A `review` mode for AI suggestions: accept or reject each change, or all of them, with `hunkAccept`, `hunkReject`, `resultChange` and the merged `result`. Changes are shown with + and − markers and "Added" and "Removed" for screen readers, never by color only; N, P, F7 and Shift F7 move between the changes and A and R decide in review mode, with announcements in a live region and texts through `labels`. The diff is also exported as tree-shakable functions: `computeDiff`, `mergeDiff`, `diffArrays`, `diffInline` and `formatJsonForDiff`. With the diffviewer design tokens in the four presets, the pass-through options and a documentation page.
- **treemap:** new `Treemap` component (`p-treemap`), a hierarchical chart drawn with absolutely positioned tiles and no dependency. `value` takes nodes with a `label` and a `value` or `children`, the size of a group being the sum of its children, laid out by a tested squarified algorithm (`squarify`, `layoutTreemap`), largest first. `maxDepth` levels are displayed at once, the groups with a header (`headerHeight`, `padding`); a click or Enter on a group drills down into it with a transition of the tiles, disabled when the user prefers reduced motion or with `animate`, and a breadcrumb, Escape or Backspace go back up; `drill` gives the current node and its path, `drillDown()`, `drillUp()` and `resetView()` do the same from code. `colorMode` colors the tiles by top group with steps of the primary palette or by `colorValue` on a primary scale, and a node `color` takes any CSS color: every tile gets a light or dark text with a 4.5:1 contrast, in light and dark mode. Labels and values are truncated or hidden in small tiles, sizes are formatted with `valueFormat` (`Intl.NumberFormat` options) or `valueFormatter`, and the `tile` and `tooltip` templates customize the content. `nodeClick`, `nodeSelect` with `selectionMode` and a two-way `selection`. The layout follows the size of the component with a ResizeObserver and is mirrored in right-to-left pages; the server renders it at a default size. The tiles form a WAI-ARIA tree: tree items with level, position and set size, accessible names with the label, the size and the share of the parent (`tileAriaLabel`), arrow keys between siblings and levels, Home, End and type-ahead, a polite announcement of each drill, a visually hidden list of the hierarchy and forced colors support. `labels` translates its texts. Theming through the new `treemap` design tokens in the four presets.
- **heatmap:** new `Heatmap` component (`p-heatmap`), a matrix of x and y categories with a value per cell, in pure SVG with no dependency and rendered on the server. `data` takes rows of values or a list of `{ x, y, value }` with `xLabels` and `yLabels`; null values leave empty cells with a dashed border. The cells take the levels of a `sequential` scale, light to dark shades of the primary color, or a `diverging` scale with two colors around a neutral `center` for correlations and differences; `steps`, `min` and `max` set the scale and `colors` replaces it with any CSS colors. A legend shows the scale, `showValues` writes the values in the cells in black or white, whichever contrasts most with the cell (relative colors, with a fallback per tone), and a tooltip shows the labels and value on hover and focus, replaceable with a `tooltip` template. The cells fill the available width, down to `minCellWidth`, the column labels thin out when they do not fit, `xAxisPosition` puts them above or below, and the columns run from right to left in RTL pages. `cellClick` emits the clicked cell. The SVG is an APG grid with column and row headers, arrow keys, Home, End and Ctrl+Home/End with a roving tabindex, each cell named by its labels and value, and a visually hidden summary of the data; texts are translatable with `labels`, numbers formatted with `locale` or `valueFormatter`, and forced colors mode is supported.
- **calendarheatmap:** new `CalendarHeatmap` component (`p-calendar-heatmap`), a value per day over a `year`, a custom range from `start` to `end`, or the 52 weeks up to today, in columns of weeks like a contribution graph. `data` takes `{ date, value }` with `Date` objects or `YYYY-MM-DD` strings read as local days, added up per day. The days take the levels of a scale from the primary palette shared with Heatmap, with `steps`, `min`, `max` and `colors`, and a "Less to More" legend. The month and day labels and `firstDayOfWeek` come from the translation, the dates of the tooltips and the accessible names from `locale` and `dateFormat`; `dayLabels` shows every other day, all or none. The squares shrink to fit the width down to 8 pixels, up to `cellSize`, then the calendar scrolls. `dayClick` emits the day, with a `tooltip` template. The SVG is an APG grid with a row per day of the week, arrows by day and week, Home and End, Ctrl+Home/End, Page Up and Page Down by month and Shift by year, each day named by its full date and value, and a visually hidden summary with the total and the highest day.
- **mediaplayer:** new `MediaPlayer` component (`p-media-player`), a video and audio player with accessible custom controls and no dependency. It wraps a native video or audio element (`type`), with `src` or several `sources`, a `poster`, `autoplay`, `loop`, `preload`, `playsInline` and `crossOrigin`, and two-way `volume`, `muted` and `playbackRate`. The controls have play and pause, a seek slider with the buffered range, a time tooltip and chapter markers, the current and total time, a mute button and a volume slider, a speed menu (`playbackRates`), a captions menu with an off item, a chapters menu, Picture-in-Picture (`pictureInPicture`, experimental, shown only where the browser supports it), fullscreen and an optional `download` link; over a video they fade out during playback without activity (`autoHide`, `hideDelay`) and come back on any pointer move or key press, and `type="audio"` gives a compact bar without video area. Captions and subtitles from WebVTT `tracks` are rendered by the component, styled by the design tokens, above the controls and in fullscreen; chapters come from a chapters track or the `chapters` input. Keyboard shortcuts anywhere in the player: Space and K, the arrows (5 seconds, `seekStep`, and the volume), J and L (10 seconds, `jumpStep`), M, C, F, Home, End and 0 to 9. The sliders follow the slider pattern with the position read as a duration in `aria-valuetext`, the menus the menu button pattern, and a polite live region announces the changes of state; texts through `labels` or the new `mediaPlayer` key of the translation. Outputs `onPlay`, `onPause`, `onTimeUpdate`, `onEnded`, `onVolumeChange`, `onRateChange` and `onError`, signals for the state, the methods `play()`, `pause()`, `seek(time)`, `skip(seconds)`, `setCaptions(index)`, `toggleFullscreen()`..., and `controls`, `start` and `end` templates. SSR and zoneless safe, right-to-left aware. Theming through the new `mediaplayer` design tokens in the four presets.

### Documentation

- **animatednumber:** documentation page with 8 sections, including KPI cards, currency and compact formats, a live counter and a stock price list, the API reference and the pass-through options.
- **cookieconsent:** documentation page with the layouts, the preferences, consent-gated content and scripts, persistence and proof of consent, Google consent mode, translations in English and French, accessibility, the API reference and the pass-through options.
- **treemap:** documentation page with 7 sections (disk usage explorer, budget with drill down, color by value, market map with custom colors and templates), the API reference and the pass-through options.
- **heatmap, calendarheatmap:** documentation pages with a weekly activity heatmap, a correlation matrix on a diverging scale, custom colors and steps, a full-year calendar and a custom range calendar, the accessibility and keyboard tables, the API reference and the pass-through options.
- **mediaplayer:** documentation page with 10 sections, the API reference and the pass-through options, with a short test pattern video, a chord and their WebVTT captions and chapters generated for the demos.

## 22.18.0 (2026-12-04)

### Features

- **docs, mcp:** API stability levels, as in Angular: an API tagged `@experimental` (may change or be removed in any minor release, always opt-in) or `@developerPreview` (may still change in a minor release, announced in the changelog) shows the level next to its name in the API tables of the docs and in the LLM docs, and the MCP server's `validate_usage` warns when code uses it (`unstable-api`). The levels are described on the new [API Stability](https://exhaustive-ui.com/stability) page. Every current API is stable.

### Documentation

- **docs:** experimental and developer preview APIs are visible across the docs: a badge next to the component in the menu, the component catalogue and the search, a badge and a note at the top of its page, a badge next to the title of a demo section for one feature of a stable component, and the existing badge in the API tables.

### Bug Fixes

- **datepicker:** `responsiveOptions` works again: below a breakpoint only `numMonths` months are shown and the last one shown has the next button. The style targeted class names the calendar no longer has, and the popup panel lacked the attribute it selected, so the months were never hidden.

## 22.17.0 (2026-12-04)

### Features

- **select:** in lazy mode the filter is sent to the server instead of filtering the loaded options on the client: `SelectLazyLoadEvent` has a new `filter` field (null when nothing is typed), and a change of the filter, typed or by `filterValue`, emits one `onLazyLoad` for the first page with the new filter. Every request asks for at least a whole page, even when the previous results were shorter, and a request equal to the last one, such as the scroller's repeat of it once the data arrives, is not emitted again. ([#2](https://github.com/e-xiste/exhaustive-ui/pull/2), thanks [@yelhouti](https://github.com/yelhouti))
- **select:** new `lazySelectedOption` input: in lazy mode, the option of the model value as a full object, shown and passed to the `selecteditem` template while the page holding it is not loaded, such as a value restored from a saved record. It only describes the value: one whose value differs from the model is ignored, and it never changes the selection.
- **multiselect:** in lazy mode the filter is sent to the server instead of filtering the loaded options on the client: `MultiSelectLazyLoadEvent` has a new `filter` field, with the same requests as Select: one for the first page on a filter change, at least a whole page each, and none repeated. ([#2](https://github.com/e-xiste/exhaustive-ui/pull/2), thanks [@yelhouti](https://github.com/yelhouti))
- **multiselect:** new `lazySelectedOptions` input: in lazy mode, the options of the model values as full objects, shown and passed to the `selecteditems` template while the pages holding them are not loaded. Options whose value is not in the model are ignored, and it never changes the selection.

### Bug Fixes

- **select:** in lazy mode the label of the value is kept once the page holding its option is replaced by another page or filter, a value whose option is not known shows that one value is selected (the `selectionMessage` translation, as MultiSelect) instead of the placeholder, and the option of a previous value is no longer shown for a new value that is not loaded. ([#2](https://github.com/e-xiste/exhaustive-ui/pull/2), thanks [@yelhouti](https://github.com/yelhouti))
- **select:** the options of a lazy list that are not loaded yet no longer throw with `optionGroupLabel` set.
- **multiselect:** in lazy mode the labels of the values are kept once the pages holding their options are replaced, and when a value has no known option the field shows the number of values selected (`selectedItemsLabel`), as with chips, instead of leaving it out; the options seen while that number is shown are remembered too. ([#2](https://github.com/e-xiste/exhaustive-ui/pull/2), thanks [@yelhouti](https://github.com/yelhouti))
- **multiselect:** in lazy mode the header checkbox toggles the loaded options: it is checked once all of them are selected, whatever is not loaded, and selecting or unselecting all keeps the values whose option is not loaded. Its `partialSelected` counts the model values, and the options kept for the `selecteditems` template are no longer emptied after toggling all.

## 22.16.1 (2026-12-04)

### Bug Fixes

- **diagram:** the connection handles are 24px targets on screen at every zoom level (WCAG 2.2 success criterion 2.5.8). The dot keeps its size: it is now drawn by the `::before` pseudo-element of the handle, so a custom style of the dot moves from `.p-diagram-handle` to `.p-diagram-handle::before`.
- **scheduler:** the event chips and the "+N more" button of the month view are at least 24px high (WCAG 2.5.8).
- **galleria:** each indicator is at least a 24px target around its dot (WCAG 2.5.8).
- **smartpastebutton:** where `CSS.escape` is missing, a field name with a backslash no longer breaks the selector used to find its element.
- **styled:** the token and `calc()` expressions run in linear time on long values with many braces or digits.
- **mcp:** the trailing slashes of the docs URL are removed in linear time (the previous expression was quadratic on a long run of slashes).

### Documentation

- The icons of the DataView loading, Table expandable row group, JsonViewer template and FileManager template and toolbar demos were not displayed: they now use the SVG icons.

## 22.16.0 (2026-12-03)

### Features

- **imageeditor:** new `ImageEditor` component (`p-image-editor`, also `p-imageeditor`), an image editor that works on a canvas in the browser, with no dependency. It loads an URL, a data URL, a `File` or a `Blob` with its EXIF orientation (`createImageBitmap`), a file from its open button or one dropped on it, with `crossOrigin` and a clear error, emitted with the `tainted` reason, when a remote image without CORS would taint the canvas. Tools: crop through the ImageCropper component (free, original, fixed ratios and circle presets, replaceable with `cropPresets`), rotate by quarter turns and straighten by a fine angle, flip, resize with a locked ratio, brightness, contrast, saturation, exposure, temperature, hue, grayscale, sepia, blur and sharpen adjustments combined in one color matrix, filter presets with thumbnails (`filterPresets`), and annotations: pen, line, arrow, rectangle, ellipse, text with a font and a size, and a redaction that pixelates a region, selected, moved, resized, restyled with ColorPicker and deleted with the pointer or the keyboard, and moved with the image by every later geometric operation. The edits are non-destructive: `[(state)]` holds the operations, the adjustments and the annotations, with undo and redo (Ctrl/⌘ Z, Ctrl/⌘ Shift Z, Ctrl Y, slider moves merged into one step), an undoable reset and `onChange`. Zoom and pan with the buttons, Ctrl and the wheel, a pinch, fit and actual size. `toBlob()`, `toDataURL()`, `toCanvas()` and `download()` export at full resolution or at a size, and the save button emits `onSave` with `exportOptions`. A configurable `toolbar` with a `toolbaritem` template for custom items, tool panels beside the image or in a bottom sheet on narrow containers, pointer events for mouse, pen and touch. A toolbar with one tab stop and the arrow keys, a focusable stage named and described by the size of the image and its annotations, labelled sliders, radio groups for the presets and the drawing tools, a list of the annotations, a polite live region ("Rotated 90°", "Crop 1200 × 800"), texts through `labels` or the new `imageEditor` key of the translation, SSR and zoneless safe. Methods `rotate`, `flip`, `crop`, `resize`, `setAdjustments`, `applyFilter`, `addAnnotation`, `removeAnnotation`, `undo`, `redo`, `reset`, `zoomTo`, `load` and `open`. With the imageeditor design tokens in the four presets, the pass-through options and a documentation page.
- **filemanager:** new `FileManager` component (`p-file-manager`, also `p-filemanager`), a file explorer bound to your own backend with no dependency. A `FileManagerProvider` adapter, given by the `provider` input or `provideFileManagerProvider()`, only needs `list(path)`; `createFolder`, `rename`, `delete`, `move`, `copy`, `upload` (progress through a callback or an Observable, canceled with an AbortSignal), `download` (a URL or a Blob), `getThumbnail`, `search` and `getDetails` each enable their feature, and the buttons, menu items, shortcuts and drops of a missing method are hidden; `readonly` hides every change. `createMemoryFileProvider(tree)` keeps a tree in memory for demos and tests, and the docs show a REST provider written with `fetch`. A toolbar (back, forward, up, refresh, new folder, upload, cut, copy, paste, rename, delete, download, search, sort, view and details pane), a Breadcrumb, a Tree of the folders loaded on demand in a resizable Splitter, the content in a details view (a Table with sortable name, size, type and modified columns and virtual scrolling for large folders), a list view or a grid view with image thumbnails, an optional details pane and a status bar with the counts and the uploads in progress. Single or multiple selection with click, Ctrl or ⌘, Shift and Ctrl+A, double click or Enter to open a folder or emit `onFileOpen`, a ContextMenu whose items `contextMenuItems` can change, inline rename with F2 and name checks, Delete with a ConfirmDialog (`confirmDelete`), drag and drop of entries onto folders to move them (Ctrl to copy) and of files from the desktop to upload them, cut, copy and paste with the keyboard, back and forward history with Alt+Left and Alt+Right, Backspace for the parent folder and type-ahead on the names. Two-way `path`, `selection`, `view`, `sortField`, `sortOrder` and `preview`, an event after each operation and a cancelable one before it (`onBeforeDelete`, `onBeforeMove`, `onBeforeUpload`...), and `onError`. The details view is a `grid` and the other views a `listbox`, both with `aria-activedescendant`, the tree a `tree`, the toolbar a `toolbar`; the focus stays on the right entry after each operation, and moves, copies, deletions and uploads are announced in a polite live region. Every text through `labels` or the new `fileManager` key of the translation, sizes with `fileSizeTypes`, dates and numbers with `locale`. Under the `breakpoint` width the tree goes into a Drawer and the default view is the list. Templates for the item icon, the empty folder, extra toolbar buttons and the details pane; theming through the new `filemanager` design tokens in the four presets.
- **aiassist:** new `@exhaustive-ui/core/aiassist` entry point, the adapter contract shared by the AI-assisted components, with no SDK, key or backend of ours. An adapter is a `complete` function that receives a typed request (`task`, `text`, ready-made `instructions`, a `context` and an `AbortSignal`) and returns text, structured data, a promise, or a stream of chunks as an `Observable` or an `AsyncIterable`. Given to one component with its `adapter` input, or to all of them with `provideAIAssist` (`AI_ASSIST_ADAPTER` token). `runAIAssist` runs a request with cancellation, and `fakeAIAssistAdapter` streams canned answers for demos and tests.
- **inlineaiassist:** new `InlineAIAssist` component (`p-inline-ai-assist`, also `p-inlineaiassist`) and `InlineAIAssistField` directive (`pInlineAIAssist`) that rewrite the selected text of an input, a textarea or a `contenteditable` element, or the whole field, with AI. Built-in actions (`improve`, `fix`, `shorten`, `expand`, `simplify`, `professional`, `friendly`), custom actions with their own instructions and a free prompt, in a filterable combobox; the answer streams into a preview to replace, try again or discard, with a stop button. The replacement is a native edit, undone with Ctrl+Z (⌘Z). Opened with a button, a button next to the selection or a keyboard shortcut (`shortcut`, `Mod+J` by default, announced with `aria-keyshortcuts`); the focus and the selection return to the field, and the changes are announced in a polite live region. Texts through `labels` or the new `aiAssist`, `aiAssistant` and `aiPrompt` keys of the `aria` translation. Theming through the new `inlineaiassist` design tokens in the four presets.
- **smartpastebutton:** new `SmartPasteButton` component (`p-smart-paste-button`, also `p-smartpastebutton`) and `SmartPasteField` directive (`pSmartPasteField`) that fill a form from the text of the clipboard with AI, with a paste dialog when the clipboard cannot be read. The fields of the closest reactive, template-driven or Signal Forms form (or the one given to `for`) are described to the model by name, label, type, options and required state, with a description from the directive or the `fields` input. The answer is checked before it is applied: unknown, disabled and read-only fields are skipped, values are converted to the type of the field, and filled fields are kept unless `overwrite` is set; `confirm` lists the values to apply first. The filled fields are marked as dirty and highlighted, and "N fields filled" is announced. `onFill` and `onError` outputs, retry and stop. Texts through `labels` or the new `smartPaste` and `smartPasteFilled` keys of the `aria` translation. Theming through the new `smartpastebutton` design tokens in the four presets.
- **smarttextarea:** new `SmartTextarea` component (`p-smart-textarea`, also `p-smarttextarea`) that suggests the end of the sentence being typed as ghost text, after a pause (`delay`), from a `role`, a `context` and `phrases` suggested as they are. `acceptKey` (`Tab`, `ArrowRight` or `Enter`) accepts it, Escape dismisses it, and typing on keeps a suggestion that matches. The ghost text is drawn in a mirror that follows the wrapping, the scroll and the direction of the textarea. Works with `ngModel`, reactive forms and Signal Forms, waits for the end of an IME composition, and describes the accept key and announces the suggestions to screen readers. `onSuggest`, `onAccept`, `onDismiss` and `onError` outputs. Texts through `labels` or the new `smartTextareaHint`, `aiSuggestion` and `aiSuggestionAccepted` keys of the `aria` translation. Theming through the new `smarttextarea` design tokens in the four presets.
- **formrenderer:** new FormRenderer component, `<p-form-renderer>`, that builds a form from a versioned, plain JSON `FormSchema`. The `text`, `email`, `password`, `number`, `textarea`, `select`, `multiselect`, `radio`, `checkbox`, `toggle`, `date`, `daterange` with the presets of DatePicker, `time`, `color`, `rating`, `slider`, `otp`, `phone`, `file`, `group` and repeatable `array` types render the controls of the library inside FormField, with its `labelVariant`. Static options or options from async loaders that can depend on other fields, `required`, `minimum`, `maximum`, `minLength`, `maxLength`, `pattern`, `minItems`, `maxItems`, the `email` check, a cross-field `equals` and named custom validators registered with `provideFormRendererValidators()` or the `validators` input, and `visibleWhen`, `disabledWhen` and `requiredWhen` conditions in the format of FilterBuilder. Sections in fieldsets, `columns` and `colSpan` on a grid that becomes one column when narrow, and steps on a Stepper that validates each step. Built on Reactive Forms: `[(value)]`, an optional `form` FormGroup and the `formGroup` signal; `onSubmit` only fires when the form is valid, otherwise every field is touched, an error summary links to the fields and the first invalid one is focused. `reset()`, `disabled`, `readonly`, `pFormRendererField` templates for custom field types, texts through the new `formRenderer` key of the translation, pass-through options and design tokens in the four presets.
- **formbuilder:** new FormBuilder component, `<p-form-builder>` (`UIFormBuilder`), a visual editor of FormRenderer schemas bound with `[(schema)]`. A palette to add fields by click or by dragging them to the canvas, limited with `types` or replaced with `palette` items and their defaults, a canvas that previews each field with FormRenderer, reordering by drag and drop, move buttons or Alt+Up and Alt+Down, duplicate and Delete, and a properties panel for the label, the key with a uniqueness check, the hint, the validation, the options and the conditions, edited with FilterBuilder. Sections and steps, undo and redo with Ctrl+Z and Ctrl+Shift+Z, a live preview of the whole form, and a JSON view to copy, download and import the schema. Panels that become tabs under `breakpoint`, announcements of every change, texts through the new `formBuilder` key of the translation, pass-through options and design tokens in the four presets.

### Documentation

- **inlineaiassist**, **smartpastebutton**, **smarttextarea:** documentation pages with offline demos, an adapter example that calls your own backend, the API reference and the pass-through options.

## 22.15.0 (2026-12-02)

### Features

- **datepicker:** range presets. In the `range` selection mode, the new `presets` input lists ranges next to the calendar, below it on screens narrower than 768px, in the popup and inline: the built-in `today`, `yesterday`, `last7Days`, `last30Days`, `last90Days`, `thisWeek`, `lastWeek`, `monthToDate`, `thisMonth`, `lastMonth`, `yearToDate`, `thisYear` and `lastYear`, computed when the panel opens with the first day of the week of the locale or `firstDayOfWeek`, and custom presets with a `label` and a `range` given as a pair of dates or a function, cut to `minDate` and `maxDate`. Picking one sets the value, shows its months, emits `onPresetSelect` and `onSelect`, and closes the popup like a range completed in the calendar. A listbox with the arrow keys, Home, End, Enter and Space, the preset that matches the value marked as selected, an announcement of the picked range, a `preset` template, the `content`, `presets`, `presetList`, `preset` and `main` pass-through keys and the new `presets` and `preset` design tokens in the four presets. Labels through the new `datePresets` key of the translation, shared with DateRangePicker. The presets are ignored in the single and multiple modes. A range can also be typed with an en dash, an em dash or `to` between the dates.
- **formfield:** `variant` puts the label inside the field: `over`, `in` and `on` float it in the empty control and move it up when the control is focused, filled or has a placeholder, with the look and the design tokens of FloatLabel, and `ifta` keeps it inside the field above the value, with the look of IftaLabel; `top`, the default, keeps it above. It works with InputText, Textarea, Password, InputMask, InputNumber, DatePicker, Select, MultiSelect, AutoComplete, CascadeSelect, TreeSelect, InputChips and Mention, and the label stays above checkboxes, radio buttons, toggle switches, listboxes and the other controls with no room for it. The label keeps its id, its `for` and its required asterisk and takes the invalid color while an error is shown, the hint, the errors and the counter stay under the control, and `provideFormFieldVariant()` sets the default variant of the fields below an injector.

### Deprecations

- **daterangepicker:** `DateRangePicker` is deprecated, use DatePicker with `selectionMode="range"` and `presets`; it will be removed in 23. It keeps working and now shares the preset code of DatePicker (`DATE_RANGE_PRESET_KEYS`, `dateRangePresetRange` and the other helpers are also exported by `@exhaustive-ui/core/datepicker`), and its labels fall back to the `datePresets` translation.

## 22.14.0 (2026-12-02)

### Features

- **sparkline:** new `Sparkline` component (`p-sparkline`), a word-sized chart in pure SVG for table cells, cards and KPIs, with no dependency and rendered on the server. `type` draws a `line`, an `area`, `bar`s with negative values below the zero line in `negativeColor`, a `winloss` chart or a `bullet` chart, the last value against a target on qualitative `ranges`. `data` takes numbers or `{ value, label }` objects, null leaves a gap; `min` and `max` fix the scale, `width` and `height` take a CSS length or pixels (`6em` by `1.5em` by default, so it follows the text) and the chart stretches to any width with strokes and dots that keep their size. `curve="smooth"` draws a monotone curve, `showMarkers` marks the `last` point, the `minmax` values or `all` of them, `referenceLine` draws a line at a value or at the `average`, `median`, `min` or `max`. Colors come from design tokens, `color`, `negativeColor` and `strokeWidth` override them. `tooltip` shows the nearest value on hover, touch and focus, with a `tooltip` template and `valueFormatter`; `focusable` adds it to the tab order with arrow keys, Home and End to move between the points, announced by a live region, and `onPointChange` emits the active point. The accessible name is a summary of the data, "12 values from 3 to 18, last 15, up 25% from first", after `ariaLabel`, replaceable with `summaryFormatter` and translatable with `labels` and `locale`. Each chart is a few paths computed once per data change, with no observer, so 1,000 points or a 100-row table stay cheap.
- **sparkline:** documentation page with 9 sections, including the types, a Table column, a KPI card, markers and reference lines, the tooltip and the keyboard, the API reference and the pass-through options.
- **speechtotextbutton:** new `SpeechToTextButton` component (`p-speech-to-text-button`, also `p-speechtotextbutton`) and `SpeechToText` directive (`pSpeechToText`) for voice dictation, with no service, key or dependency. It uses the speech recognition of the browser, the Web Speech API (`SpeechRecognition` or `webkitSpeechRecognition`): in Chrome and Edge the browser sends the audio to the speech service of its vendor, Firefox does not support it. The dictation is written into an input or a textarea given to `for` (a reference, an `ElementRef`, a selector or a `pSpeechToText` field), at its caret, with the interim text replaced as the user speaks and an `input` event so that forms see it, and appended to `transcript`, a model to bind two-way, for example to the `draft` of a Chat inside its `composerActions` template. `lang` (defaults to the document then the browser language), `continuous`, `interimResults` and `maxAlternatives`; `onStart`, `onEnd`, `onResult` (`transcript`, `isFinal`, `alternatives`) and `onError` with readable messages for `not-allowed`, `no-speech`, `network`, `audio-capture` and more. A pluggable engine through the `provider` input or the `SPEECH_TO_TEXT_PROVIDER` token, for a server or an in-browser model. Toggle button with `aria-pressed`, Start and Stop dictation texts, Escape to stop, polite announcements, a pulsing ring that stays still with reduced motion, and a disabled state with the reason in its name and a tooltip where speech recognition is not supported or on the server (`isSupported` signal). Reuses the Button styles (`severity`, `listeningSeverity`, `variant`, `size`, `rounded`, `raised`, `iconOnly`, `tooltip`). Texts through `labels` or the new `startDictation`, `stopDictation`, `dictationUnsupported`, `dictationStarted` and `dictationStopped` keys of the `aria` translation. SSR and zoneless safe. Theming through the new `speechtotextbutton` design tokens in the four presets.
- **button:** `ariaPressed` input, the `aria-pressed` attribute of a toggle button.
- **stampdesigner:** new `StampDesigner` component (`p-stamp-designer`, `p-stampdesigner`) to design a company or official rubber stamp, and `Stamp` (`p-stamp`) to draw it anywhere, with no dependency. Round, oval or rectangular stamps with a single, double or dashed border, texts curved along the top and bottom arcs with star, dot or diamond separators, centre lines and a formatted date line, all fitted to their room so that no text overflows, the same on the server and in every browser; six system font families, five ink presets or any color, opacity, rotation and a deterministic worn ink texture. A form control for template-driven forms, reactive forms and Signal Forms whose value is a plain `StampConfig`; templates (company, Paid, Received, Approved, Confidential), a keyboard operable list of lines (Enter adds, Alt with the arrows moves, buttons to move and remove, with announcements), ink colors as a radio group, built from InputText, SelectButton, Select, Slider, ToggleSwitch, ColorPicker and DatePicker. `toSVG()`, `toDataURL()`, `toBlob()` and `download()` give an SVG or a transparent PNG at any size and pixel density, also as `stampToSVG()`, `stampToDataURL()` and `stampToBlob()` functions. The stamp is an image named with its texts; texts replaceable through `labels`; SSR and zoneless safe. Documentation page with 13 sections, the API reference and the pass-through options.
- **xlsx:** new `@exhaustive-ui/core/xlsx` entry point that writes real Excel workbooks (.xlsx) with no dependency: `createXlsx(workbook)` returns a `Blob`, deflated with the browser's `CompressionStream` and stored where it does not exist, `createXlsxSync` an uncompressed one and `downloadXlsx(workbook, filename)` saves it. Several sheets with cleaned, unique names; columns with a `header`, a `key` (dot paths allowed), a `type` (string, number, currency, percent, date, datetime or boolean, inferred from the values by default), a `numFmt` and a `width` computed from the content by default; real Excel dates; a bold, frozen header row with filter buttons; cell objects for a bold total or a cell format; right-to-left sheets. Text that starts like a formula (`=`, `+`, `-`, `@`) is written as marked text and never as a formula, and the text is escaped for XML.
- **table:** `exportExcel(options)` exports the data to an .xlsx workbook named after `exportFilename`, like `exportCSV`: the columns with a field except `exportable: false` ones, the `exportHeader` of a column, `exportFunction`, the filtered and sorted rows with the frozen rows first, `selectionOnly` and `allValues`. Numbers, booleans and dates keep their type; `options.columns` sets the type, number format or width of a column by field, and `sheetName`, `filename`, `frozenHeader` and `autoFilter` the rest. The workbook code is loaded on the first export only.
- **barcode:** new `Barcode` component (`p-barcode`) that draws a linear barcode as an inline SVG rendered on the server, with encoders written for ExhaustiveUI and no dependency: `format` `code128` (any ASCII text, with the code sets A, B and C chosen for the shortest symbol), `ean13`, `ean8`, `upca`, `upce`, `code39`, `itf14` with bearer bars, `itf` and `codabar`. EAN, UPC and ITF-14 compute the check digit when it is missing and validate it when it is given; `checksum` adds the optional check character of Code 39 and ITF. `displayValue` prints the value under the bars, with the guard bars and digit groups of EAN and UPC, `fontSize`, `width` of a module and `height` of the bars in pixels, `margin` for the quiet zone with the default of each format, `color` and `background` that default to design tokens and stay black on white in dark mode. A value that cannot be encoded draws no bars: an error state, an `error` template and `onError` with a reason (`invalid-character`, `invalid-length`, `invalid-check-digit` or `invalid-format`) and a message that tells what is wrong. `toSVG()`, `toDataURL()` and `download()` export an SVG or a PNG. The barcode has the `img` role and a name with the format and the value, the errors are announced, and every text can be replaced through `labels`. Theming through the new `barcode` design tokens in the four presets.
- **progresscircle:** new `ProgressCircle` component (`p-progress-circle`, also `p-progresscircle`), a determinate circular progress indicator drawn as a pure SVG, rendered on the server, with no dependency. `value` between `min` and `max` (clamped), the rounded percentage or the value followed by `unit` in the center (`showValue`), and a `content` template that receives the value, `percent`, `min`, `max` and `completedSegments`, for an icon or "3/5". `size` `small` or `large` or any size through the `--p-progresscircle-size` CSS variable, `strokeWidth`, `severity` (secondary, success, info, warn, danger, contrast), `color` and `trackColor`, `rounded` line caps, `segments` with a `segmentGap` for steps, and an `indeterminate` mode. The ring follows the value with a transition, disabled when reduced motion is preferred. It has the `progressbar` role with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext` (replaceable with `ariaValueText`), named by `ariaLabel` or `ariaLabelledBy`; the indeterminate mode has no value. Theming through the new `progresscircle` design tokens in the four presets.
- **formfield:** new `FormField` component (`p-form-field`, also `p-formfield`, class `UIFormField` so that it never clashes with the `FormField` directive of Angular Signal Forms) that gives any control a label, a hint and error messages, wired for assistive technologies without an id to write. It finds the focusable element of the projected control, gives it an id, names it with the label (`for` on a native field, `aria-labelledby` on a composite one such as the combobox of a Select, focused by a click on the label), lists the hint, the errors and the character limit in its `aria-describedby` and sets `aria-invalid` and `aria-required`, keeping the attributes the control already has; several checkboxes or radio buttons become a labelled `group` or `radiogroup`. Errors are read from Reactive forms, template-driven forms and Signal Forms, shown according to `showErrors` (`touched`, `dirty`, `submitted` or `always`), one or all (`showAllErrors`), in a polite live region; their messages come from `errorMessages`, the message of the validator, `provideFormFieldMessages`, the new `formErrors` translation or English defaults, with `{param}` placeholders such as `{requiredLength}` (Signal Forms `minLength` errors use the same messages). Required fields get an asterisk hidden from screen readers or the other fields an "(optional)" text (`requiredIndicator`); `layout` vertical or horizontal (`labelWidth`), `size`, disabled styling, a character `counter` that announces the characters remaining after a pause, `label`, `hint`, `error` and `counter` templates, the `pFormFieldHint` and `pFormFieldError` directives for custom markup and `pFormFieldControl` (or the `FORM_FIELD_CONTROL` token) to choose the control. No change to the inputs. Texts through `labels` or the new `fieldRequired`, `fieldOptional`, `characterLimit`, `charactersRemaining` and `charactersOver` keys of the `aria` translation. SSR and zoneless safe. Theming through the new `formfield` design tokens in the four presets.
- **map:** new `Map` component (`p-map`, class `UIMap` so that it does not hide the JavaScript `Map`), an interactive map of places with no API key, no account and no stylesheet to add. It draws OpenStreetMap tiles by default, with their attribution always shown, or any raster tile source through `tileUrl`, `attribution`, `minZoom` and `maxZoom`, with [Leaflet](https://leafletjs.com) 1.9, an optional peer dependency (BSD-2-Clause) loaded with a dynamic import in the browser only: the pages without a map and the server-side rendering never load it. Two-way `[(center)]` and `[(zoom)]`, `markers` with a title, a description and data of your own, `fitMarkers` and `fitToMarkers()`, popups rendered by Angular from a `popup` template, `marker` and `item` templates, `onMarkerClick`, `onMapClick`, `onMoveEnd` with the bounds shown, and `onReady` with the Leaflet map and namespace for lines, shapes and plugins. The scroll wheel zooms with Ctrl or ⌘ held by default, with a hint, so that the page keeps scrolling (`scrollWheelZoom`), and `interactive` turns the map into a static view. Accessible: a labelled `region` with keyboard instructions, Leaflet's arrow and plus or minus keys, markers reachable with Tab that open their popup with Enter or Space and get the focus back on Escape, a list of the places as the text alternative of the map (`list`, `[(listVisible)]`), labelled zoom buttons, polite zoom announcements, no animation with reduced motion, and replaceable texts through `labels`. A loading placeholder while Leaflet loads, and an error that tells to `npm install leaflet` when it cannot be loaded. The Leaflet layout rules ship with the styles, themed through the new `map` design tokens in the four presets, light and dark. Clustering is not built in.
- **filterbuilder:** new `FilterBuilder` component (`p-filter-builder`, also `p-filterbuilder`), a query builder with no dependency. Groups joined by AND or OR, with an optional NOT toggle (`showNot`), hold rules (a field, an operator and a value) and sub-groups down to `maxDepth`. The `fields` input lists the fields with a `text`, `number`, `date`, `boolean`, `select` or `multiselect` type, which sets the operators (equals, contains, starts with, ends with, less or greater than, between, any of, none of, before, after, is empty...) and the value editor: InputText, InputNumber, DatePicker, ToggleSwitch, Select, MultiSelect, and two editors for `between`; the operators can be set per field or per type, and an `ng-template pFilterBuilderEditor="field"` replaces the editor of a field. Add, duplicate and remove rules, add and remove groups. The value is a serializable expression tree, `{ logic, not?, filters: [{ field, operator, value } | group] }`, bound with template-driven forms, reactive forms or Signal Forms, with a `filterBuilder` error while a rule is incomplete, the incomplete rules highlighted once left or touched, `onChange` and an `onlyValid` event that emits the complete part of the filter when it changes. The utilities `filterBuilderToPredicate` (filter an array in memory, without case and accents, dates by day), `filterBuilderToText` (readable summary), `filterBuilderToTableFilters` (the `filters` of a Table, when it can express the filter), `filterBuilderPrune`, `filterBuilderCount` and `filterBuilderIncomplete` are exported. Every group and rule is a named `group`, every control is named after its rule and group ("Field for rule 2 in group 1"), additions and removals are announced and the focus moves to the new rule or the next item; replaceable texts through `labels`, `ariaLabel` and `ariaLabelledBy`. Rules wrap on small screens. Theming through the new `filterbuilder` design tokens in the four presets.
- **gauge:** new `Gauge` component (`p-gauge`), a read-only meter drawn in SVG with no dependency. `type` draws a thick `arc`, a half circle by default, a `radial` dial with ticks, labels and a needle, or a `linear` bar, horizontal or vertical with `orientation`, with a pointer. `value`, `min` and `max`, `ranges` of colored bands with a `label` (their `color`, a theme `severity`, or the success, warn and danger colors in order), and `scale` with a `step`, explicit `ticks`, `minorTicks`, `labels` and a `labelFormatter`. `startAngle` and `endAngle` shape the arc and the dial, `reverse` the direction, `thickness` and `size` the drawing: arc and radial gauges scale with their viewBox, linear gauges are redrawn at their measured size so that their text keeps its size and their ticks never overlap; a horizontal gauge starts on the right in a right-to-left page. `valueFormatter`, a `center` template for arc and radial gauges, `color` and `colorByRange` for the value, and `animate` for smooth transitions of the arc, needle and pointer, disabled when the user prefers reduced motion. The gauge has the `meter` role with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and an `aria-valuetext` that includes the label of the current range, which is also displayed so that the color is never the only information; `role="img"` is a fallback, `label` a visible caption that names it, and `labels` translates its texts. The server renders the final SVG. Theming through the new `gauge` design tokens in the four presets.
- **diagram:** new `Diagram` component (`p-diagram`), a node-based flow editor for workflows and automations with no dependency. Nodes (`id`, `position`, `data`, `type`, `width`, `height`, `draggable`, `connectable`, `selectable`, `deletable`) and edges (`source`, `sourceHandle`, `target`, `targetHandle`, `label`, `type` `bezier`, `step` or `straight`, `animated`, `markerEnd`) are bound with `[(nodes)]` and `[(edges)]`, the nodes are drawn in an HTML layer by a template per type (`pDiagramNode="typeName"`) and the edges in an SVG layer, where only the edges of moved nodes get a new path. Connection handles are placed in the templates with `pDiagramHandle` (`type` source or target, `position`, `handleId`). The canvas pans by dragging the background or with Space and a drag, zooms with Ctrl or ⌘ and the wheel, a pinch, the controls or `zoomOnScroll`, between `minZoom` and `maxZoom`, with `[(viewport)]`, `fitView`, `fitViewOnInit`, `setCenter` and `screenToFlowPosition`, an optional minimap and a `dots` or `lines` background. Nodes are dragged, alone or selected together, with `snapToGrid`; Shift and click or a Shift and drag box select, Delete or Backspace delete, and connections are dragged from handle to handle or onto a node, checked by `isValidConnection`, with `autoConnect`. `onNodesChange`, `onEdgesChange`, `onConnect`, `onNodeClick`, `onEdgeClick`, `onSelectionChange` and `onViewportChange`; `layout()` and the exported `layoutDiagram` place the nodes in layers, `toObject()` saves the diagram. Every action works with the keyboard: arrow keys move the focused node (Shift for larger steps), Space selects, Delete removes, Enter on a source handle opens a list of the valid targets to connect; a polite live region announces each change, a list of the nodes and their connections is always available as a text alternative, every text is replaceable through `labels`, and animated edges stand still when reduced motion is preferred. Nodes render on the server. Theming through the new `diagram` design tokens in the four presets.
- **daterangepicker:** new `DateRangePicker` component (`p-date-range-picker`, also `p-daterangepicker`), a form control for a range of dates built on DatePicker, with no dependency. Two months side by side (`numberOfMonths`, one month on small screens) and a listbox of presets next to them, below on small screens: `today`, `yesterday`, `last7Days`, `last30Days`, `last90Days`, `thisWeek`, `lastWeek`, `monthToDate`, `thisMonth`, `lastMonth`, `yearToDate`, `thisYear` and `lastYear`, computed when the panel opens with the first day of the week of the locale or `firstDayOfWeek`, and custom presets with a `label` and a `range` given as a pair of dates or a function. The preset that matches the range is highlighted, the `Custom range` item otherwise (`showCustomPreset`). The range can be typed in the input with the date format of the locale, such as `02/12/2026 – 09/12/2026` (`dateFormat`, `rangeSeparator`). `minDate` and `maxDate` cut or disable the presets, `disabledDates` and `disabledDays`, an optional time picker (`showTime`, `hourFormat`), `inline`, `showClear`, `onRangeSelect`, `onPresetSelect` and `onClear`, `preset`, `header`, `footer` and `dropdownicon` templates. The value is a `[start, end]` pair of dates, or null, with template-driven forms, reactive forms and Signal Forms, `invalid`, `disabled`, `size`, `fluid` and `variant`. A combobox input that opens a dialog, keyboard support from the input to the presets and the calendars, a focus trap, announcements of the selected range and replaceable texts through `labels`. Theming through the new `daterangepicker` design tokens in the four presets.
- **pdfviewer:** a new PdfViewer component shows PDF documents with pdf.js, an optional Apache-2.0 dependency loaded only where a viewer is shown: pages drawn on demand at the density of the screen, a text layer that can be selected, searched and read by screen readers, links, zoom and fit modes, rotation, search with highlighted matches, protected files, download and full screen, with an accessible toolbar and two-way bound page, zoom and rotation. It works without configuration and loads nothing from a CDN; `providePdfViewer({ workerSrc })` reads the documents in a web worker.

### Bug Fixes

- **scheduler:** in a week or day view with a fixed height, the row of day names and numbers and the all-day row no longer shrink and cut the day numbers, and taller events wrap their title and time instead of cutting them.

### Documentation

- **speechtotextbutton:** documentation page with 11 sections, the API reference and the pass-through options.
- **xlsx:** documentation page (Utilities > Excel Export) with 8 sections: basic usage, types and formats, multiple sheets, Blob, Table, security and the API.
- **table:** an Export to Excel section, with the whole table or the selected rows.
- **formfield:** documentation page with 15 sections, the API reference and the pass-through options.
- **gauge:** documentation page with 11 sections, the API reference and the pass-through options.
- **diagram:** documentation page with 10 sections, among them custom nodes, handles and validation, save and restore and an order workflow, the API reference and the pass-through options.
- **progresscircle:** documentation page with 9 sections, including an upload, the API reference and the pass-through options.

## 22.13.3 (2026-12-02)

A new documentation site: an angular.dev-inspired design with a top bar for Docs, Components, Icons and Playground, Ctrl K search, a new home page with the new components live, a components catalogue, and Build with AI and MCP server pages. No change to the packages.

### Documentation

- **site:** a new design for the documentation site, inspired by angular.dev: black as the primary color with purple-tinted grays and a red-pink-violet accent gradient, Inter Tight, Inter and JetBrains Mono. A top bar leads to four spaces, Docs, Components, Icons and Playground, each with its own menu; the search opens with Ctrl K or ⌘K and is built with CommandPalette. Page headers can copy the page as Markdown, component pages tell coding agents how to get the page from the MCP server, guides end with previous and next links, and the 404 page is new.
- **landing:** a new home page: the new components shown live in tabs with their code, twelve featured components, a section on building with coding agents, the features as cards, the icons and the migration commands.
- **pages:** a catalogue of all components at /components, and two new pages, Build with AI (/ai) and MCP server (/mcp). The LLMs.txt page is now called llms.txt and Markdown.

## 22.13.2 (2026-12-02)

Galleria accessibility fixes, a report of untranslatable classes in migrate-from-primeflex, and a docs cleanup: galleria demos show their images again, no more PrimeTek branding in the demos, rewritten PrimeFlex guide.

### Features

- **schematics:** `migrate-from-primeflex` reports the PrimeFlex classes that have no Tailwind equivalent (`col`, `col-fixed` and their `sm:` to `xl:` forms, `field`, `field-checkbox`, `field-radiobutton`, `formgrid`, `formgroup-inline`) with their file, line and a suggested hand conversion, in external and inline templates and in the string literals of `[class]` and `[ngClass]`. They are left in place, so the layout keeps rendering until PrimeFlex is removed; Tailwind and application classes are never reported.

### Bug Fixes

- **galleria:** the previous and next item buttons are named from the locale (`aria.prevPageLabel` / `aria.nextPageLabel`) and no longer carry the invalid `role="navigation"`; the indicators are tabs of a tablist, and their dot is a decorative span instead of a nested button.

### Documentation

- **docs:** the Support menu no longer links to the OpenNG Discord server, and the version switcher lists ExhaustiveUI only instead of the Optimus UI and PrimeNG sites.
- **docs:** the Markdown template demo loads its image from the site instead of the PrimeTek CDN; the Editor accessibility and ChromeVox links point to live pages; the Exhaustive Icons page no longer links to the removed OpenNG Icons page.
- **galleria:** the demos pass `images()` to `value` again, so the galleries show their images; the TreeSelect lazy demo passes `loading()` so the loader only shows while nodes load.
- **primeflex:** the migration section of the PrimeFlex guide is built around `ng generate @exhaustive-ui/core:migrate-from-primeflex` instead of PrimeTek's `pf2tw` (kept as the credited source of the class dictionary): what it converts, the Tailwind v3/v4 detection and the `--tailwindVersion` and `--path` options, a table of hand conversions for the reported classes, the dropped `reset` and `grid-nogutter` classes (`reset` was wrongly listed as left alone), and the removal of the dependency and stylesheet. The overview and compatibility sections name PrimeFlex 4.0.0 (February 2025) as the latest release, and the PrimeNG migration and v22 update pages link to the guide.
- **demos:** the demos of Avatar, Button, ContextMenu, Dialog, Drawer, IconField, MegaMenu, Menu, Menubar, SpeedDial, Toolbar and the Tailwind headless dialog draw the ExhaustiveUI mark in the theme's primary colors instead of PrimeTek's PrimeNG logo, and the Menu and Chip demos show ExhaustiveUI instead of PrimeTek's names. The Card and Slider demos use nature photos instead of images of the PrimeNG and PrimeVue logos, which are removed from the site, the Editor read-only demo no longer quotes PrimeTek's slogan, and the country flag sprite is served by the site instead of primefaces.org.

## 22.13.1 (2026-12-01)

Accessibility pass: every demo of the docs site passes axe; fixes in Table, TreeTable, the menus, Editor, Stepper, Tabs, FileUpload, ImageCompare, Listbox, MeterGroup, ProgressBar, DatePicker, ToggleButton and Galleria, plus a Chat scroll fix.

### Bug Fixes

- **chat:** after sending a message the conversation always scrolls to it, even when a scroll event queued before the send arrives late and the render that scrolls comes later.
- **menu:** with a custom item template, a menuitem is named by what the template renders instead of an `aria-label` holding only the label, so a shortcut or badge in the template no longer mismatches its accessible name (WCAG 2.5.3).
- **table:** the operator and constraint dropdowns of the column filter menu are named by the `aria.filterOperator` and `aria.filterConstraint` locale keys, as documented, instead of having no accessible name.
- **table:** an enabled `pReorderableRowHandle` takes the focus, so it is no longer left `aria-hidden` when it is drawn with an unlabelled `svg[pIcon]`.
- **table:** the row selection checkbox and radio button are named by `aria.selectRow` / `aria.unselectRow` from the first render, not only after the first selection change.
- **table:** icon-only `pRowToggler`, `pInitEditableRow`, `pSaveEditableRow` and `pCancelEditableRow` controls are named by the `aria.expandRow` / `aria.collapseRow`, `aria.editRow`, `aria.saveEdit` and `aria.cancelEdit` locale keys, as documented, and a row toggler exposes `aria-expanded`. A name of the template or a visible text is kept.
- **table:** the table container joins the tab sequence while its content overflows it, such as a table wider than its container without `scrollable`, so that the keyboard can scroll it (WCAG 2.1.1).
- **menubar, tieredmenu, contextmenu, megamenu, panelmenu:** with a custom item template, a menuitem (and a PanelMenu header or tree item) is named by what the template renders instead of an `aria-label` holding only the label, as Menu does, so a shortcut, badge or extra text in the template no longer mismatches its accessible name (WCAG 2.5.3).
- **panelmenu:** an `item` template given with `pTemplate="item"` is rendered in the panel headers too, not only in the submenu items.
- **editor:** the buttons and the dropdowns of the default toolbar are named by new keys of the `aria` translation (`bold`, `italic`, `underline`, `heading`, `font`, `textColor`, `backgroundColor`, `textAlign`, `orderedList`, `unorderedList`, `insertLink`, `insertImage`, `insertCodeBlock`, `removeStyles`) with an English fallback, translated in every language of `@exhaustive-ui/locale`. The dropdown buttons that Quill draws in place of the toolbar selects, which had no accessible name, take the `aria-label` of their select, also in a custom toolbar, and their options are named by their label or value.
- **fileupload:** the progress bar shown during an upload is named by the new `aria.uploadProgress` translation key.
- **imagecompare:** the range input is named by the new `aria.comparisonSlider` translation key when neither `ariaLabel` nor `ariaLabelledBy` is set, instead of having no accessible name.
- **treetable:** the row checkbox (`p-treetable-checkbox`) and the header checkbox are named by the `aria.selectRow` / `aria.unselectRow` and `aria.selectAll` / `aria.unselectAll` translation keys when no `ariaLabel` or `ariaLabelledBy` is given, as in Table, instead of having no accessible name.
- **listbox:** the checkbox of an option is inert, as in MultiSelect, so an option (`role="option"`) no longer holds a focusable input (nested-interactive); a click on it still toggles the option. The options of a disabled Listbox are `aria-disabled`.
- **stepper:** a `p-step-list` whose steps all render a `content` template is no longer a `tablist`, which held no tab, and its panels are no longer tab panels.
- **tabs:** a tab references its panel with `aria-controls` only when a `p-tabpanel` with the same value exists, so a tab menu without panels no longer points to missing elements.
- **metergroup:** a static `aria-label` or `aria-labelledby` attribute written on `p-metergroup` is kept when the `ariaLabel` / `ariaLabelledBy` inputs are not set, instead of being removed by the host binding, so the meter keeps its accessible name.
- **progressbar:** an `aria-label` or `aria-labelledby` written as a plain attribute on `<p-progressbar>` is kept instead of being removed by the bindings of the `ariaLabel` and `ariaLabelledBy` inputs, which still take precedence when they are set.
- **datepicker:** a day that cannot be selected, such as a day of an adjacent month or one outside `minDate` and `maxDate`, and a disabled month of the month view are marked `aria-disabled`, so they are announced as unavailable.
- **togglebutton:** a disabled ToggleButton, also used by every option of SelectButton, is marked `aria-disabled`, so it is announced as unavailable.
- **galleria:** new `ariaLabel` and `ariaLabelledBy` inputs name the `region` of the gallery, so that several galleries on a page can be told apart.

### Documentation

- **a11y:** the scrolling API and accessibility tables can be reached and scrolled with the keyboard, and the SplitButton template demo shows the text its accessible name announces.
- **table:** the Table demos name their icon-only buttons, progress bars, filter dropdowns, action column headers and reorder handles, give decorative flags and avatars an empty `alt`, and use a heading level that fits the page outline.
- **a11y:** the TreeTable demos name their icon-only buttons, the action column header and the column toggle; the ToggleButton customized and disabled demos are named by their visible label instead of an `ariaLabel` that did not contain it; the FileUpload template demo names its progress bar with `ariaLabel`; the MeterGroup template demo puts its buttons after the meter; the Editor, FileUpload and ImageCompare accessibility sections and the locale API table document the new translation keys, and the Stepper and Tabs accessibility sections the roles of templated steps and the panel references of a tab menu.
- **a11y:** the demos of Accordion, Breadcrumb, Carousel, Fieldset, Galleria and Panel give their landmarks distinct names, the SpeedDial demos name their action buttons, the pass through guide and Playground name their frames, the Roadmap and Tailwind pages use heading levels that fit the page outline, and the low contrast samples of the accessibility guide are images with a text alternative.

## 22.13.0 (2026-12-01)

Component icon inputs take the SVG icons of @exhaustive-ui/icons, the docs site no longer loads an icon font, and a new migration moves projects from the pi pi-* font to the SVG icons.

### Features

- **schematics:** new `icons-migration` schematic, also run by `ng update`, from the `@openng/icons` font to the SVG icons of `@exhaustive-ui/icons`: an empty `<i>` or `<span>` whose static class names one icon (`class="pi pi-check text-xl"`) becomes `<svg pIcon [icon]="check" class="text-xl">` in inline and external templates, keeping its other classes and attributes (`pi-spin` becomes `spin`, `pi-fw` is dropped, `aria-label` becomes `label`), and `<p-inputicon class="pi pi-search">` draws the svg inside. The constants are imported and exposed on the component (renamed `iconCheck` on a clash with a member, an import or a template variable), `SvgIcon` is added to the standalone imports or to the NgModule declaring the component, the renamed font icons follow `data/aliases.json` (`pi-star-fill` to `starSolid`) and `@exhaustive-ui/icons` is added to `package.json` with the range of `@exhaustive-ui/core`. `--style=sharp` imports from `@exhaustive-ui/icons/sharp`; `--inputs` also rewrites the `icon` inputs (`icon="pi pi-check"` to `[icon]="check"`) and the `'pi pi-check'` strings and `OpenngIcons` constants of TypeScript icon properties such as menu items, which requires `@exhaustive-ui/core` 22.13 or later; `--remove-font` removes the font stylesheet and dependency once no `pi-` class is left. Bound or interpolated class lists, brand logos and unknown names are left as they are and listed with their file and line. Running it twice changes nothing: `ng generate @exhaustive-ui/core:icons-migration`.
- **icon:** every component input and option that took an icon CSS class also takes an icon of `@exhaustive-ui/icons` (an `IconData` such as `check` from `@exhaustive-ui/icons/round`), drawn inline as an `svg[pIcon]` that keeps the theme class, the pass-through section and the data attributes of the icon element, so themes size and space it as before; a string renders exactly as before. The new `IconValue` type (`string | IconData`) covers the `icon` of Button, the pButton directive, `ButtonProps`, SplitButton, Tag, Chip (`ChipProps` too), Avatar, Message, ScrollTop, DatePicker and the new `icon` input of InputIcon (a string goes on the host classes); `loadingIcon` (spun) of Button, pButton, Select, MultiSelect, CascadeSelect, Tree, TreeTable, Table and DataView; `dropdownIcon` of SplitButton, Select, MultiSelect and AutoComplete; `chipIcon` of MultiSelect; `removeIcon` of Chip; `closeIcon` of Message, Dialog and Inplace; `maximizeIcon` and `minimizeIcon` of Dialog and `DynamicDialogConfig`; `showIcon` and `hideIcon` of SpeedDial; `onIcon` and `offIcon` of ToggleButton; `expandIcon` and `collapseIcon` of Accordion; `incrementButtonIcon` and `decrementButtonIcon` of InputNumber; `checkboxIcon` of Checkbox; `chooseIcon`, `uploadIcon` and `cancelIcon` of FileUpload; `icon`, `acceptIcon` and `rejectIcon` of ConfirmDialog and of `Confirmation` (ConfirmationService, ConfirmPopup); `iconOnClass` and `iconOffClass` of Rating; and the `icon` of `MenuItem` (Menu, TieredMenu, Menubar, MegaMenu, ContextMenu, PanelMenu, Breadcrumb, Dock, SpeedDial, SplitButton), `MegaMenuItem`, `CommandPaletteItem`, `TreeNode` (with `expandedIcon` and `collapsedIcon`), `ToastMessageOptions` (with `closeIcon`), `MeterItem` and `SelectItem`. `isIconData`, `iconData` and `iconClass` from `@exhaustive-ui/core/icon` tell the two forms apart in custom templates.

### Bug Fixes

- **confirmpopup:** the `icon` CSS class of a confirmation is applied to the icon element again (the style read the confirmation signal as an object, so the class was always missing).
- **mcp:** `check` recognizes a directive whose selector is restricted to an element, so `<svg pIcon pButtonIcon [icon]="check">` no longer reports `pIcon` and `icon` as unknown inputs of ButtonIcon.

## 22.12.0 (2026-12-01)

Exhaustive Icons: 278 original SVG icons in Round and Sharp styles, with Light, Regular, Bold and Solid weights, rendered inline with no font.

### Features

- **icons:** new `@exhaustive-ui/icons` package: 278 SVG icons drawn on a 24×24 grid in two styles, `@exhaustive-ui/icons/round` (round caps and joins) and `@exhaustive-ui/icons/sharp` (square caps, miter joins, cut corners). Each icon is one frozen constant holding one path, `check` for the stroke drawing shared by the Light, Regular and Bold weights and `checkSolid` for the solid variant, which every icon has: the filled drawing, or for linear icons such as check, arrows and chevrons the same path drawn at the Bold width of the style whatever the weight of the text (the path string is shared, so importing both costs a few bytes), so an app bundles only the icons it imports: about 45 bytes gzip per icon. Editors show a preview of each icon. `ICON_NAMES` and the `IconName` type come from a separate `@exhaustive-ui/icons/names` entry point so the list never lands in an app bundle by accident. `data/aliases.json` maps the OpenNG Icons font names that changed (`star-fill` to `starSolid`, `file-o` to `file`) and lists the brand logos that are not provided.
- **icon:** new `Icon` component (`p-icon`) and `SvgIcon` (`svg[pIcon]`, the svg element alone with one path) that draw an icon of `@exhaustive-ui/icons`, or any `{ n, d, s }` object, as inline SVG: no font, no extra request, no render-blocking CSS, no layout shift (`width` and `height` of `1em` as attributes), SSR and zoneless safe. The icon takes the size and the color of the text, `weight` sets `light`, `regular` or `bold`, otherwise the stroke follows the `--p-icon-stroke-round` and `--p-icon-stroke-sharp` CSS variables of the text; `label` turns the decorative icon (`aria-hidden`) into an image with an accessible name, and `spin` rotates it unless the user prefers reduced motion. `provideIcons({ check, trash })` registers icons for the `name` input (`<p-icon name="trash" />`), in the application, route or component providers. The CSS is about 500 bytes with zero specificity, so a Tailwind `size-*` class overrides the size.
- **tailwindcss:** the `font-thin` to `font-black` utilities also set the stroke weight of the p-icon icons (thin to light: light, normal and medium: regular, semibold to black: bold), in the Tailwind v4 CSS and the v3 plugin.

### Documentation

- **icons:** new Exhaustive Icons page (`/exhaustive-icons`) with 13 sections: why, installation, usage, solid, weights, Tailwind, CSS variables, names, spin, Round and Sharp, accessibility, a searchable gallery of every icon loaded on scroll, and measured sizes against the icon font.

## 22.11.0 (2026-12-01)

Five new components: Chat for AI assistants, PhoneInput, SignaturePad, JsonViewer and CopyButton, and an InfiniteScroll fix.

### Features

- **copybutton:** new `CopyButton` component (`p-copy-button`, also `p-copybutton`) and `CopyToClipboard` directive (`pCopyToClipboard`) that copy a text to the clipboard, with no dependency. The text is a `value`, a function called on each copy that may return a promise (kept inside a `ClipboardItem` so that Safari allows it), or the text of a `target`: an element, a template reference or a selector, the value of an input, a textarea or a select, the text content of anything else, such as a code block. `html` adds an HTML version for a rich copy. It uses `navigator.clipboard` in a secure context and falls back to a hidden textarea and `execCommand('copy')` otherwise or when the API refuses, keeping the focus and the selection of the page; `copied` and `copyError` report the result. The button reuses the Button styles (`severity`, `variant` text or outlined, `size`, `rounded`, `raised`, `iconOnly`), its icon turns into a check for `feedbackDuration` ms with a "Copied" text, an optional `tooltip`, and the result is announced in a polite live region. Texts through `labels` or the new `copy`, `copied` and `copyFailed` keys of the `aria` translation; the directive gives the button role and keyboard support to non-interactive hosts and a `data-p-copy-state` attribute during the feedback. SSR and zoneless safe. Theming through the new `copybutton` design tokens in the four presets.
- **phoneinput:** new `PhoneInput` component (`p-phone-input`, also `p-phoneinput`), a form control for international phone numbers with no required dependency. A searchable country Select lists every country with its emoji flag, its name localized by `Intl.DisplayNames` (`locale`) and its dial code; `defaultCountry`, two-way `[(country)]`, `preferredCountries` listed first, `onlyCountries` and `excludeCountries`. The number is formatted as you type without moving the caret, and typing, pasting or autofilling a number that starts with `+` or `00` selects the country of its dial code, following the area code for shared codes such as +1. Built-in metadata covers every ITU country calling code with the lengths of the national numbers, and the formats and leading digits of about fifty countries. The value is an E.164 string, or the `international` or `national` format with `valueFormat`. Light validation of the length and the prefix, exposed as `valid()` and `validation()` and as a `phoneNumber` error on the form control; a full validation with `libphonenumberValidator(() => import('libphonenumber-js/max'))`, an optional MIT peer dependency loaded in the browser only, which can also accept mobile numbers only. `phoneInputParse`, `phoneInputFormat`, `phoneInputValidate` and `phoneNumberValidator()` are exported. It works with template-driven forms, reactive forms and Signal Forms, FloatLabel and IftaLabel, with `invalid`, `disabled`, `readonly`, `size`, `fluid` and `variant`, `onCountryChange` and `onComplete`, `country` and `selectedcountry` templates, a `tel` input with `autocomplete="tel"`, replaceable texts through `labels` and announcements of the detected country and of invalid numbers. Theming through the new `phoneinput` design tokens in the four presets.
- **jsonviewer:** new `JsonViewer` component (`p-json-viewer`, also `p-jsonviewer`), a read-only, collapsible tree of any JSON value, with no dependency. Strings, numbers, booleans and null have their own colour, a collapsed object or array shows its size (`{3 keys}`, `[12 items]`), `expandDepth` sets the levels open at first, the `toolbar` and the `expandAll`, `collapseAll` and `toggle` methods open or close the tree, and `sortKeys`, `rootName`, `arrayIndexes` and `quoteKeys` shape it. `filter` adds a search input that highlights the matching keys and values, expands their ancestors, counts and announces the matches and moves between them; `filterMode="filter"` hides the rest and `filterValue` is two-way. Each node copies its value or its path, with buttons or Ctrl+C and Ctrl+Shift+C, announced to screen readers; `pathFormat` gives a JSONPath (`$.users[2].email`), a dot path or a JSON Pointer, also in `onNodeSelect`, `onNodeExpand`, `onNodeCollapse` and `onCopy`. With `parse`, a JSON text is parsed and an invalid one shows the message, the line, the column and the faulty character, and emits `onParseError`. Large values stay fast: only expanded nodes are rendered, children beyond `pageSize` are split into groups that expand on demand, long strings are cut after `maxStringLength` with a show more button, and circular references show as `[Circular]`. It follows the WAI-ARIA tree pattern (levels, positions, roving tabindex, arrows, Home, End, `*` and type-ahead, right to left aware), with `string`, `number`, `boolean`, `null`, `value`, `key` and `error` templates, replaceable `labels`, pass-through options and the new `jsonviewer` design tokens in the four presets.
- **signaturepad:** new `SignaturePad` component (`p-signature-pad`, `p-signaturepad`) to capture a handwritten signature, with no dependency. Pointer Events for the mouse, a pen and touch, with smooth quadratic curves whose width follows the speed of the pointer or the pressure of a pen (`minWidth`, `maxWidth`, `velocityFilterWeight`), `penColor` from the theme by default, `backgroundColor`, drawn at the pixel density of the screen and kept when the pad is resized. Undo, redo and clear in an optional toolbar, also with Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z, clearing included; `readonly` and `disabled`. A form control for template-driven forms, reactive forms and Signal Forms, `null` while empty so that `required` means signed, with a `valueFormat` of `'png'` (data URL), `'svg'` or `'points'` (strokes with their time and pressure, given back to draw the signature again); `toDataURL()`, `toBlob()`, `toSVG()`, `toPoints()` and `fromPoints()`, and PNG or SVG values shown under new strokes. A Type tab gives keyboard and screen reader users a typed signature in a handwriting font, exported the same way; the pad is an image named with its status, described by instructions, with announcements when it is signed, cleared, undone or redone, a roving toolbar and tabs that follow right-to-left layouts, and texts replaceable through `labels`. SSR and zoneless safe. Documentation page with 12 sections, the API reference and the pass-through options.
- **chat:** new `Chat` component (`p-chat`), an accessible conversation UI for AI assistants that works with any model or backend: it renders `messages` (`id`, `role` user, assistant or system, Markdown `content`, `status` streaming, error or done, `createdAt`, `attachments`, `author`, `feedback`) and emits `send` with the text and the attached files. The answers are rendered with the Markdown component, streamed with a caret; while one is generated (`generating` or a streaming message) the send button becomes a stop button that emits `stop`. The composer has an auto-growing textarea, Enter to send and Shift+Enter for a new line (`sendOnEnter`), `placeholder`, `disabled`, `maxLength` with a counter, `[(draft)]`, optional attachments from a file picker or a paste (`allowAttachments`, `accept`, `maxAttachments`, `[(draftAttachments)]`) and `suggestions` shown while the conversation is empty. Copy (`messageCopy`), regenerate and retry on errors (`retry`), optional thumbs up and down (`feedback`, `feedbackChange`) and editing of the last user message (`editable`, `edit`). The conversation follows a streamed answer only if the reader is at its end, with a jump to latest button otherwise, and loads older messages with the InfiniteScroll directive (`hasMoreHistory`, `loadingHistory`, `loadHistory`). Screen readers hear each answer once it is complete, through a polite log region, not token by token; the conversation is `aria-busy` while an answer is generated, every action is a labelled button reachable with the keyboard, and every text is replaceable through `labels`. `message`, `avatar`, `empty`, `header`, `footer` and `composerActions` templates, SSR and zoneless safe, RTL aware, and the new `chat` design tokens in the four presets.

### Bug Fixes

- **infinitescroll:** in the up direction with nothing more to load (`hasMore` false or `disabled`), a list that overflows its container by less than `distance` is no longer pulled back to its end when it changes after the reader scrolled up.

### Documentation

- **copybutton:** documentation page with 10 sections, the API reference and the pass-through options.
- **jsonviewer:** documentation page with 10 sections, including search, large data and JSON text parsing, the API reference and the pass-through options.
- **chat:** documentation page with 10 sections, including a streamed answer, streaming with stop and errors, the history and the integration with a streaming fetch, the API reference and the pass-through options.

## 22.10.0 (2026-11-30)

Six new components with no required dependency: Markdown for streamed AI answers, CommandPalette, QRCode, DashboardGrid, ImageCropper and the InfiniteScroll directive.

### Features

- **mcp:** a Dockerfile for the MCP server, in `packages/mcp`.
- **qrcode:** new `QRCode` component (`p-qr-code`) that encodes a `value` into a QR code, with no dependency: the encoder of Project Nayuki (MIT) is vendored, with numeric, alphanumeric and UTF-8 modes and the smallest version that fits. `errorCorrectionLevel` L, M, Q or H, `size` in pixels, `margin` for the quiet zone, `foreground` and `background` colors that default to design tokens and stay dark on light in dark mode, so that scanners read the code. It is an inline SVG, rendered on the server, or a canvas with `type="canvas"`. An `icon` URL or template in the center removes the modules behind it and forces the H level; `moduleStyle` draws square, rounded or dotted modules and `finderStyle` rounded finder patterns. `status` covers the code with a loading, expired or scanned overlay, the expired one with a refresh button that emits `onRefresh`, and a `status` template. `toDataURL()` and `download()` export a PNG or an SVG. The code has the `img` role and a replaceable "QR code" name, optionally followed by the value, and the status changes are announced. Theming through the new `qrcode` design tokens in the four presets.
- **infinitescroll:** new `InfiniteScroll` directive (`pInfiniteScroll`), with no dependency, built on IntersectionObserver. It emits `scrolled` when the end of a list comes within `distance` (pixels or percent) of the edge of its scroll container, found by itself or set with `scrollContainer`, or of the page with `scrollWindow`, and keeps asking until the first pages fill it. With `direction="up"` it emits `scrolledUp` for older items, like the history of a chat, and keeps the scroll position when they are prepended. `loading`, `hasMore`, `disabled` and `throttle` control the requests, and `manual` turns it into a load more button that calls `loadMore()`. It sets `aria-busy` while loading, announces the loads and the end of the list in a polite live region with replaceable `labels`, and moves the focus between the items with Page Down, Page Up, Ctrl+Home and Ctrl+End, as in the WAI-ARIA feed pattern. It works with plain lists, DataView, Listbox and non-virtual Tables.
- **imagecropper:** new `ImageCropper` component (`p-image-cropper`, also `p-imagecropper`), an image cropper without any dependency. The crop area stays fixed while the image moves, zooms and rotates underneath, with the mouse, the wheel, a finger or a pinch, and always covers it. The image comes from an URL, a `File` or a `Blob` (object URLs are revoked for you), with loading, error and empty states. Fixed or `'free'` `aspectRatio` with resize handles, `rect` or `round` `cropShape`, `minCropSize` / `maxCropSize`, a rule of thirds grid, `[(zoom)]`, `[(rotation)]`, `flipHorizontal` and `flipVertical` models, and `[(crop)]` in pixels of the source image with its percentages. `getCroppedImage()` gives the result as a `Blob` (type, quality, width, height, max size, round cut), `getCroppedDataUrl()` as a data URL, and `onCropComplete` is emitted when an interaction ends. The crop area is a focusable application: arrow keys move it, +/- and Page Up/Down zoom, [ and ] rotate, Alt and the arrows resize a free crop, each step announced; texts replaceable through `labels`, reduced motion respected, SSR and zoneless safe. Documentation page with 9 sections, the API reference and the pass-through options.
- **dashboardgrid:** new `DashboardGrid` component (`p-dashboard-grid`), a free dashboard layout with no dependency, rendered with CSS grid so the layout shows on the server and before the JavaScript loads. Tiles are placed with `[(layout)]` (`id`, `x`, `y`, `w`, `h`, `minW`, `maxW`, `minH`, `maxH`, `static`, `draggable`, `resizable`) on `columns` of `rowHeight` pixels with a `gap`, and drawn by an item template, typed with `pDashboardGridItem`. In `editable` mode, tiles are dragged with pointer events, from anywhere or from a `dragHandle`, and resized from the sides and corners of `resizeHandles`, with a placeholder; the tiles in the way are pushed down or swap, `compact` moves them up (`vertical`) or leaves them (`none`), and static tiles never move. `breakpoints` change the columns with the width of the grid, with a layout per breakpoint in `[(layouts)]` or one scaled from the base layout, and the tiles stack in one column below `stackBelow`. `addItem`, `removeItem` and `findFreeSpace`, `onLayoutChange`, `onDragStart`, `onDragEnd`, `onResizeStart`, `onResizeEnd` and `onBreakpointChange`. Tiles are moved and resized with the keyboard alone (Space or Enter to pick up and drop, arrow keys to move, Shift and arrow keys to resize, Escape to cancel), each step announced by a polite live region, with replaceable texts through `labels`; RTL aware, and the tiles glide to their place unless reduced motion is preferred. Theming through the new `dashboardgrid` design tokens in the four presets.
- **commandpalette:** new `CommandPalette` component (`p-command-palette`), a command menu in the style of cmdk: a search input above a list of commands, in a modal dialog (the Dialog mask, motion and focus trap, the focus given back on close) or in place with `inline`. A global `shortcut` opens it, `mod+k` by default (Ctrl+K, ⌘K on Apple devices), configurable or disabled; `visible` and `query` are two-way. `items` take a label, an icon, a description, `keywords`, a `shortcut` hint rendered as `<kbd>` keys, `disabled`, a `command` callback, a `routerLink` or a `url`; an item with `items` is a group with a heading, and an item with `children` opens a nested page, with a breadcrumb and Backspace to go back (`onPageChange`). The built-in fuzzy matching ranks the results and highlights the matched characters, a `filter` function replaces it, and `shouldFilter="false"` with `onSearch` (debounced by `delay`) and `loading` makes a server-side search; `recent` adds a group of the last commands, kept in the local storage with `recentStorageKey`. The input follows the combobox pattern with a listbox popup (`aria-activedescendant`), with the arrow keys (wrapping unless `loop` is false), Home, End, Page Up, Page Down and Enter, the active option following the mouse and scrolled into view, and a live region announcing the results. `item`, `group`, `empty`, `header` and `footer` templates, key hints in the default footer, replaceable `labels`, an optional virtual scroll, and the new `commandpalette` design tokens in the four presets. `commandPaletteFuzzyMatch` is exported for custom filters.
- **markdown:** new `Markdown` component (`p-markdown`) that renders GitHub flavoured Markdown: headings, lists, blockquotes, images, tables with alignment, task lists, strikethrough and autolinks. Its parser has no dependency and runs during server-side rendering; the output is rendered with Angular templates, raw HTML is shown as text unless `allowHtml` is set (then sanitized), and only safe URLs are kept, with `urlTransform`, `linkTarget` and `linkRel` for links. Built for AI answers: with `streaming`, unclosed emphasis, code, links and tables are closed provisionally, a caret follows the text, and the unchanged blocks keep their DOM while the text grows. Code blocks have a language label, a copy button announced to screen readers, optional `lineNumbers` and highlighting through a `highlighter`, such as `highlightJs(() => import('highlight.js/lib/common'))` loaded on the first code block, with colors from design tokens. Heading ids and anchors (`headingAnchors`), `onHeadingsChange` and `scrollTo` for a table of contents, `code`, `link` and `image` templates, replaceable texts through `labels`. Theming through the new `markdown` design tokens in the four presets.

### Bug Fixes

- **fileinput:** with `ariaLabelledBy`, the dropzone and the add tile of the images variant are named by the external label followed by their own visible text, as WCAG 2.5.3 asks: their name only held the external label.
- **table:** the scroll container of a `scrollable` table without virtual scroll is focusable, so that keyboard users can scroll it.

### Documentation

- **qrcode:** documentation page with 9 sections, the API reference and the pass-through options.
- **dashboardgrid:** documentation page with 9 sections, the API reference and the pass-through options.
- **commandpalette:** documentation page with 9 sections, the API reference and the pass-through options.
- **markdown:** documentation page with 9 sections, including a streamed AI answer, the API reference and the pass-through options.

## 22.9.1 (2026-11-25)

Fewer false reports from the template validator; a Claude Code plugin, a starter template and Markdown pages for coding agents.

### Features

- **agents:** a Claude Code plugin, with a short skill and the MCP server: `/plugin marketplace add e-xiste/exhaustive-ui`, then `/plugin install exhaustive-ui@exhaustive-ui`. `npx skills add e-xiste/exhaustive-ui` also finds the skill; it used to offer an internal one.
- **template:** a starter application, Angular 22 with ExhaustiveUI and the configuration of the coding agents: `npx tiged e-xiste/exhaustive-ui/templates/angular my-app`.

### Bug Fixes

- **mcp:** `validate_usage` and `check` no longer report the inputs of RouterLink (`[fragment]`, `[queryParamsHandling]`...) on a link that also carries a directive such as pRipple or pButton, nor `scope`, `headers` and the other native attributes of a table cell.
- **llms:** the component cards show the two-way syntax of an input (`[(first)]`) instead of an unfilled placeholder.

### Documentation

- **site:** `.md` after the address of a page gives its Markdown version, as the LLMs page says: it answered with the HTML home page. A client that sends `Accept: text/markdown` gets it at the normal address, and the HTML pages link to it. `llms.txt` and `llms-full.txt` are also at the root of the site.
- **migration:** the install of the PrimeNG guide failed with npm while `primeng` was there: it now passes `--legacy-peer-deps`. The guide also covers the `baseUrl` option, which stops the build on TypeScript 6.
- **site:** a [comparison](https://exhaustive-ui.com/comparison) with PrimeNG, Optimus UI and Angular Material, and the cases where they suit better.
- **migration:** a [case study](https://exhaustive-ui.com/migration/sakai), sakai-ng from PrimeNG 21 to ExhaustiveUI 22.
- **llms:** the tables of the guides are tables in the Markdown documentation too.
- **migration:** the PrimeNG pages said that its repository is archived, that v21 gets no more fixes and that its Community license is for non-profits. The repository publishes security fixes for the MIT versions, and the Community license has other conditions.
- **site:** an address that does not exist is a 404 instead of the home page, and a missing Markdown, text or JSON file a short text one.
- **llms:** in the Markdown documentation and the MCP server, the sections of a component have the title and the order they have on the site ("Pagination: Basic" instead of "paginatorbasic-doc"). The sections that are not on the site, left from older versions, are no longer included.
- **site:** 12 sections are back on the site and in the Markdown documentation, with their examples corrected: Toast life, clear and target, Select custom filter, overlays inside a Dialog, DatePicker header and footer and touch UI, InputMask clear icon, Image preview source, FileUpload custom upload, TreeTable cell editing, and CSS layers with Bootstrap.

## 22.9.0 (2026-11-25)

`ng add` sets up your AI coding tools; the MCP server joins the official MCP registry.

### Features

- **ng add:** asks which AI coding tools you use (Claude Code, Cursor, Gemini CLI, OpenAI Codex, VS Code; none by default) and adds the MCP server to their configuration and a section pointing to the ExhaustiveUI guide to their instructions. Existing files are extended, never replaced. Pass `--ai` to skip the prompt.
- **schematics:** `ng generate @exhaustive-ui/core:ai-config` does the same in a project that already uses ExhaustiveUI.
- **mcp:** the package declares its `mcpName`, to be listed in the official MCP registry as `io.github.e-xiste/exhaustive-ui`.

## 22.8.5 (2026-11-24)

Scheduler lists the events outside the visible hours; Kanban, Tour, DatePicker and disabled field polish.

### Features

- **scheduler:** in the week and day views, the events outside `dayStartHour` and `dayEndHour` are no longer hidden without a trace: a "N earlier" or "N later" button on the top or bottom edge of the day lists them in the popover of the month view. New labels `earlier`, `earlierAriaLabel`, `later` and `laterAriaLabel`.

### Bug Fixes

- **kanban:** a board that scrolls keeps its fading edges and shows a thin scrollbar, which the fade no longer hides at its ends.
- **tour:** the card no longer shows a focus ring when a step opens: it receives the focus so that screen readers read the step, but it is not a control. The buttons keep their focus ring. The `card.focusRing` design tokens are deprecated and unused.
- **multiselect, cascadeselect, treeselect:** a disabled field carries `aria-disabled` on its root, since its visible label is outside the combobox, so accessibility checkers treat its muted text as disabled (axe `color-contrast`).
- **datepicker:** the week numbers and their header are no longer styled as disabled; they use the muted text color, with a readable contrast.

### Documentation

- **scheduler:** the views demo has an event outside the visible hours.

## 22.8.4 (2026-11-24)

Select is named by its `<label for>`, as in FloatLabel and IftaLabel.

### Bug Fixes

- **select:** a `<label for>` matching `inputId` (FloatLabel, IftaLabel or a plain label) now names the non editable combobox through `aria-labelledby`. The combobox is a span, which a label does not name natively, so it had no accessible name when empty (axe `aria-input-field-name`) and was named by its value otherwise.

### Documentation

- **select:** the Accessibility section describes the label association.

## 22.8.3 (2026-11-24)

With Signal Forms, fields are styled as invalid once touched or submitted, not on page load.

### Bug Fixes

- **forms:** with Signal Forms, a field bound with `[formField]` is no longer styled as invalid (red border, `aria-invalid`) before the user touches it. Signal Forms write the field's validity to the `invalid` input of the component, which overrode an `[invalid]` binding; the form components now also take the `touched` state Signal Forms provide and show `invalid` once the field is touched or the form is submitted, like the error messages. Without a `touched` value, `invalid` applies at once as before.

### Documentation

- **forms:** the Signal Forms sections describe the touched behaviour, and the v22 migration checklist no longer lists it as a known issue.

## 22.8.2 (2026-11-24)

AutoComplete multiple mode passes axe, and the landing page is fully accessible.

### Features

- **chip:** `removeIconFocusable`: set it to false to keep the remove icon clickable but out of the tab order and hidden from screen readers, for a chip whose parent removes it from the keyboard.

### Bug Fixes

- **autocomplete:** in multiple mode the chips are a listbox next to the input instead of around it, so the combobox is no longer inside the listbox (axe `aria-required-children`), and the chip remove icons are no longer focusable buttons inside the options (axe `nested-interactive`). The arrow keys now move the focus to the chips themselves, which show the focus ring; Delete removes the focused chip like Backspace. The layout is unchanged.

### Documentation

- **autocomplete:** the Accessibility section describes the chip listbox and the Delete key.
- **landing:** fix every axe violation on the landing page (light and dark, 1440px and 390px, every hero sample app and the Settings drawer). The hero sidebar entries are now keyboard reachable buttons in a `nav`, with an accessible name in slim mode and `aria-current` on the selected one; icon-only buttons, footer links, inputs, toggles, checkboxes, charts, knobs, the meter group and progress bars are named through the components' own inputs (`ariaLabel`, `ariaLabelledBy`, `inputId`); images get a real or empty alt; the content sections sit in a `main` landmark, the topbar is a `header` and the landing footer a `footer`; the Inbox section titles meet the contrast ratio.

## 22.8.1 (2026-11-24)

Fixes from a full review of the six new components (Scheduler, Kanban, RichTextEditor, Mention, InputChips, Tour) and their docs.

### Bug Fixes

- **scheduler:** events of the week and day views stay on their hour lines on the days of a daylight saving time change.
- **scheduler:** Escape cancels a drag even when the dragged event has the focus, and the pointer release no longer emits onEventClick.
- **scheduler:** on a narrow screen, onViewChange is emitted once at start, for the narrow view, instead of first for the wide view; the breakpoint input can change at runtime.
- **scheduler:** moving or resizing an event with Alt and the arrow keys keeps it within the visible hours, like a drag.
- **scheduler:** Escape on the second day of an overnight event returns to a slot of that day.
- **scheduler:** events of one slot or less show their title and time on one line instead of a line cut in half, and the agenda times no longer wrap on small screens.
- **scheduler:** the agenda is a named group instead of a region landmark, so several schedulers on a page no longer repeat landmarks.
- **kanban:** a collapsed column is now a strip as tall as the board, with its toggle at the top, its count horizontal under it and only its title written vertically, cut with an ellipsis when too long; the count no longer overflows the strip, the strip has a hover state and a click anywhere on it expands the column.
- **kanban:** columns are named groups instead of region landmarks, so two boards on a page no longer repeat landmarks such as "To do" (axe `landmark-unique`).
- **kanban:** columns shrink to their min width before the board scrolls, and the edges of a board that scrolls fade out, so a column cut by the edge reads as more to scroll.
- **richtexteditor:** a paste over `maxLength` that spans several paragraphs is now cut to the limit instead of being dropped.
- **richtexteditor:** a value written by the form, such as a reset, no longer goes into the undo history, so undo cannot bring back the previous content.
- **richtexteditor:** the placeholder is no longer shown over a value while Tiptap loads or during server-side rendering.
- **richtexteditor:** the toolbar separators and dividers stay visible in the disabled state.
- **richtexteditor:** `toolbar` ignores names that are not buttons, such as label keys, instead of rendering empty buttons.
- **richtexteditor:** the error logged when Tiptap is missing gives the install command.
- **mention:** a mention typed right before a word no longer deletes that word when a suggestion is chosen.
- **mention:** the suggestion panel follows the trigger when the textarea or the input scrolls, and when the mention wraps to the next line.
- **mention:** the Enter that commits an IME composition in Safari no longer inserts the highlighted suggestion.
- **mention:** the textarea announces its suggestion popup with `aria-haspopup="listbox"`.
- **mention:** the field no longer overflows a narrow container when `cols` is wider than it.
- **inputchips:** the small and large sizes have the height of the other fields of the same size (InputText, Select...), with or without chips.
- **inputchips:** a chip rendered by the `chip` template shows the focus ring when it has the keyboard focus.
- **inputchips:** removing a chip with a click in the `chip` template (`remove($event)`) no longer emits `onChipClick` for the next chip, and moves the focus to the input like the default remove icon.
- **inputchips:** resetting the form also clears the text typed but not added yet, so the label no longer stays floated and the text is not added on blur.
- **inputchips:** in the Material preset, the hover and focus backgrounds of the filled variant no longer apply to a disabled field.
- **tour:** the spotlight, the mask cut-out and the card stay on the target while the page scrolls or the window is resized, instead of easing behind it.
- **tour:** a step whose target gets hidden while it is displayed is centered, instead of drawing the spotlight in the top left corner.
- **tour:** the `p-tour` element takes no room in its parent, so it no longer adds an empty gap in a flex or grid layout.

### Documentation

- **scheduler:** the Locale section explains time zones and daylight saving time, and the keyboard table describes page up and page down in the time grid.
- **kanban:** the Collapsible Columns demo shows two folded columns and a limit, and the Accessibility section describes columns as groups, and the Scroll section the shrinking columns and the faded edges.
- **richtexteditor:** the "Editor vs RichTextEditor" section lists what RichTextEditor adds and warns that Quill and Tiptap do not write the same HTML; the API names the `onInit` binding of `onEditorInit`.
- **mention:** the Accessibility section describes what screen readers get from the textarea, which is not a combobox.
- **inputchips:** the Float Label and Ifta Label demos keep a fixed width as chips are added, a shorter placeholder fits phones, and the Signal Forms section explains that `maxLength` validates the number of chips while `max` stops adding them.
- **tour:** the Controlled section lists the `finish()` method.
- **docs:** keyboard keys and inline code are readable in dark mode (WCAG AA contrast).

## 22.8.0 (2026-11-23)

Six new components, all free and MIT: Scheduler, Kanban, RichTextEditor, Mention, InputChips and Tour. None of them depends on a paid library.

### Features

- **scheduler:** new `Scheduler` component (`p-scheduler`), a free event calendar written from scratch on native `Date` and `Intl`, without any calendar library. Four views, `month`, `week`, `day` and `agenda`, with two-way `view` and `date`, a header with Today, previous and next buttons, an `Intl` title in the `locale` and a view switcher, or a `header` template. Overlapping events sit side by side in the time grid, all-day events go to the all-day row, and month cells show up to `maxEventsPerDay` events with a "+N more" popover. With `editable`, events are moved and resized by drag and drop, mouse and touch, snapping to `slotDuration` and auto-scrolling, or with Alt and the arrow keys; `onEventChange` gives the new dates and the application updates its `events`. `selectable` emits `onRangeSelect`, `onViewChange` gives the visible range to load events lazily, and `onEventClick`, `onDateClick` and `onSlotClick` report clicks. `firstDayOfWeek` and the Today text follow the translation configuration, `showWeekends`, `dayStartHour`, `dayEndHour`, `nowIndicator`, an `event` template, replaceable `labels`, a narrow-screen `narrowView`, ARIA grid semantics and live announcements. Custom event colors get a dark or light text automatically. Theming through the new `scheduler` design tokens in the four presets.
- **kanban:** new `Kanban` component (`p-kanban`), a free task board built on `@angular/cdk/drag-drop`, with no other dependency. Cards are dragged within a column or to another column, with a placeholder and a preview, and the board updates `[(columns)]` with new arrays before it emits `onCardMove` (`item`, `fromColumn`, `toColumn`, `fromIndex`, `toIndex`). Work in progress `limit` per column, shown as "3 / 5", with full and over the limit states, a `canDrop` rule and disabled columns, refused with a visible and announced reason. Optional column reorder (`reorderColumns`, `onColumnReorder`), collapsible columns (`collapsible`, `onColumnToggle`), an add card button (`showAddButton`, `onAddCard`), `onCardClick`, `card`, `columnHeader`, `columnFooter` and `empty` templates, horizontal scrolling with a `scrollHeight` that keeps the headers visible, and snap scrolling on small screens. Cards and columns move with the keyboard alone (Space or Enter to pick up and drop, arrow keys, Home and End, Escape to cancel), every step announced by a live region, with replaceable texts through `labels`. Theming through the new `kanban` design tokens in the four presets.
- **richtexteditor:** new `RichTextEditor` component (`p-rich-text-editor`), a rich text editor built on Tiptap and ProseMirror, next to `Editor`, which stays available unchanged. Its value is an HTML string, or the Tiptap JSON document with `format="json"`. The `toolbar` input lists the buttons (bold, italic, underline, strike, code, headings 1 to 3, bullet and numbered lists, quote, code block, link, the four alignments, undo, redo and clear formatting) and follows the WAI-ARIA toolbar pattern: one tab stop, arrow keys, `aria-pressed`, `aria-keyshortcuts`. Links are edited in an inline panel with URL validation, `maxLength` limits the characters of the text with an optional count (`showCount`), and `extensions` adds Tiptap extensions. It works with template-driven forms, reactive forms and Signal Forms, has `placeholder`, `readonly`, `disabled`, `invalid`, `fluid`, `variant`, `size` and `autofocus`, a `toolbar` template, replaceable texts through `labels`, and `onInit`, `onTextChange`, `onSelectionChange`, `onFocus` and `onBlur` events. The four MIT Tiptap packages it needs (`@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-text-align`) are optional peer dependencies, loaded in the browser only. Theming through the new `richtexteditor` design tokens in the four presets, content styles included.
- **mention:** new `Mention` component (`p-mention`) that suggests users, tags or commands while a trigger is typed at the start of a word, in a textarea (`autoResize`, `rows`, `cols`) or a single-line input (`multiline="false"`). Its value is the plain text. `triggers` sets the characters, `@` by default, several at once such as `@` for users and `#` for tags; `onSearch` gives the trigger and the query, and the app answers by setting `suggestions`, at once or after a request (`delay`, `minQueryLength`, `loading`). The chosen suggestion replaces the query with the trigger, its `optionLabel` and a space, and emits `onSelect`. The panel reuses the overlay and the option styles of AutoComplete and opens under the line of the trigger, or under the field with `position="field"`; `item` (with the trigger in its context), `empty`, `header` and `footer` templates, `scrollHeight`, `appendTo` and an optional virtual scroll. Arrow keys, Enter, Tab and Escape drive the suggestions while the focus stays in the field, with the combobox ARIA attributes and a live region announcing the results. It works with template-driven forms, reactive forms and Signal Forms, has `small` and `large` sizes, `filled`, `fluid`, `invalid`, `disabled` and `readonly` states, and the new `mention` design tokens in the four presets.
- **inputchips:** new `InputChips` component (`p-input-chips`, `p-inputchips`) to type free-text values, such as tags or email addresses, each shown as a removable chip, without the suggestions of AutoComplete. Enter adds a chip; a `separator` (a string or a RegExp) splits typed and pasted text, and pasting several lines adds one chip per line. `addOnBlur`, `addOnTab`, `allowDuplicate`, a `max` number of chips, a `maxChipLength`, a `transform` (to lowercase, for example) and a `validate` function, with an `onReject` event telling why a value was not added. It works with template-driven forms, reactive forms and Signal Forms (`maxLength` on the field limits the number of chips), FloatLabel, IftaLabel and IconField, has `small` and `large` sizes, the `filled` variant, `fluid`, `readonly`, `chip` and `removeicon` templates and replaceable texts through `labels`. The chips are a listbox: arrows, Home, End, Backspace and Delete move between and remove chips, mirrored in right-to-left layouts, and a live region announces the changes. Theming through the `inputchips` design tokens of the four presets, which gain `filledHoverBackground`, `invalidPlaceholderColor` and `chip.focusColor` (the unused `chip.color` is deprecated).
- **tour:** new `Tour` component (`p-tour`) for guided onboarding tours. Each step highlights its `target`, a CSS selector, an element or a function, with a spotlight cut out of the mask that follows the target on scroll and resize, and explains it in a card with a title, a text, a step counter, progress dots and back, next, done and close buttons. Steps without target are centered; a missing target is centered or skipped (`missingTarget`) with a warning. The card is placed on the `top`, `right`, `bottom` or `left` of the target, or `auto`, flips when there is no room, has an arrow and is RTL aware. `visible` and `activeIndex` are two-way, with `onStepChange`, `onFinish` and `onClose` and the `start()`, `next()`, `prev()`, `goTo()` and `close()` methods. It has `mask`, `dismissableMask`, `closeOnEscape`, `disableInteraction`, spotlight padding and radius, `step`, `header`, `content` and `footer` templates and replaceable texts through `labels`. The card is a dialog, modal with the mask, that takes the focus, keeps it while the mask is displayed, gives it back at the end, supports the arrow keys and announces each step; transitions follow `prefers-reduced-motion` and nothing is rendered on the server. Theming through the new `tour` design tokens in the four presets.

### Documentation

- **scheduler:** documentation page with 8 sections, the API reference and the pass-through options.
- **kanban:** documentation page with 10 sections, the API reference and the pass-through options.
- **richtexteditor:** documentation page with 17 sections, the API reference and the pass-through options, and an "Editor vs RichTextEditor" note on both pages.
- **mention:** documentation page with 14 sections, the API reference and the pass-through options.
- **tour:** documentation page with 10 sections, the API reference and the pass-through options.
- **landing:** the New Components section of the home page shows the six components with live demos.

## 22.7.0 (2026-11-23)

Contrast: text in the four theme presets meets WCAG AA in light and dark mode.

### Bug Fixes

- **themes:** text meets the WCAG AA contrast ratio (4.5:1) in the four presets, light and dark, checked token by token and with axe on every docs page:
    - Light mode, Aura, Lara and Nora: the primary color is the 700 shade (it was 500, 600 in Nora; white text was at 2.5:1 on emerald). Filled success, info and warn buttons, badges and tags use the 700 shade, help and danger the 600 shade; hover and active go one and two shades darker. Outlined, text and link buttons use the same shades for their text.
    - Material: the primary color is the 900 shade, success and info the 800 shade, danger the 700 shade. The warn button, badge and tag keep their orange background with dark text, since white never reaches 4.5:1 on Material orange.
    - Messages, toasts and inline messages: the success, warn and error text is one or two shades darker in light mode, and one shade lighter in dark mode (Aura, Lara, Material).
    - Dark mode: Material and Nora help and danger buttons, badges and tags are one shade lighter.
    - The InputGroup addon text uses the muted text color instead of the icon color. The muted text color is the 600 shade in Aura and Lara light mode, like Nora, so it stays readable on hovered and focused rows. The Material Stepper step number and the Nora invalid placeholder are darker; the Nora dark muted text is lighter.
    - Docs examples: the DataView and Carousel tags no longer force a dark background that only suited Aura, and colored backgrounds in the AnimateOnScroll, unstyled and pass through examples are dark enough for white text.

    The new shades change how the default themes look. To keep the previous colors, override the tokens in a custom preset, for example `semantic.colorScheme.light.primary.color: '{primary.500}'`.

## 22.6.0 (2026-11-22)

A large audit pass: server rendering crashes, accessibility (axe on every docs page), generated example code that compiles, documentation prose matching the API.

### Bug Fixes

- **ssr:** server rendering no longer reaches browser-only globals: the `pBadge` directive (used by `pButton` with a badge) built its badge with `document`, Dock read `window.matchMedia` on init, Splitter spread `children` (not iterable on the server), a stateful Table wrote to browser storage when filtered or selected on the server. Overlay alignment, MegaMenu resize, CascadeSelect media query and ConfirmPopup animation frame are guarded too.
- **dock:** destroying a Dock removes its media query listener; it ran the listener instead and left it registered.
- **contextmenu:** router links get `p-contextmenu-item-link-active` on the active route; `routerLinkActiveOptions` was bound without `routerLinkActive`.
- **templates:** bindings to members that do not exist, found by type-checking the templates: the TreeTable scrollable view passed an undefined value to its row template, the DataView empty message went through an unresolved reference, the Table filter separator pass through context and the DatePicker input icon `data-p` read undefined values.
- **accessibility:** fixes from an axe audit (WCAG 2.1 AA) of every docs page:
    - Stepper: `aria-controls` only points to panels that exist, panels are labelled by their step, `aria-selected`/`aria-current` sit on the tab button; a vertical stepper is a set of disclosure buttons and regions instead of a tablist.
    - SpeedDial: no menuitem nested in a menuitem, items named from `label`, the tooltip or `title`, the main button named from the locale by default.
    - Slider: range handles had no `aria-valuenow` (they read `value()` instead of `values()`).
    - OrderList and PickList named every option with its `dataKey` value; the Listbox option `aria-posinset` was rendered as a bogus `ariaposinset` attribute.
    - Accessible names by default (new locale keys `aria.moreOptions`, `aria.showOptions`, `aria.otpLabel`, `aria.expandLabel`, `aria.collapseLabel`, `aria.filterLabel`): Tree toggles and node checkboxes, SplitButton and AutoComplete dropdown buttons, SpeedDial button, InputOtp inputs, Listbox filter, the Panel toggle with a header template.
    - Labels reach the element that has the role: ImageCompare (range input), ScrollTop and Carousel buttons, Listbox select-all checkbox, Avatar image `alt`.
    - New `ariaLabel`/`ariaLabelledBy` inputs on Terminal, MeterGroup and ProgressBar.
    - Galleria thumbnails are tabs; MegaMenu items lose the disallowed `aria-level`, RadioButton the redundant `aria-checked`; ScrollPanel content is keyboard scrollable and its scrollbars point to it; the empty AutoComplete chip container is no longer an empty listbox; the Panel toggle no longer reuses the header id.
- **types:** Dialog and ConfirmDialog `breakpoints`, `style` and `contentStyle`, ConfirmDialog `visible` and Accordion `multiple` and `selectOnFocus` are typed instead of `any`.
- **manifest:** the rendering details of other components (ToastItem, TTBody, GalleriaItem, the menu `*Sub` components...) are marked `@internal`: the cards, `get_component` and `validate_usage` no longer present them as public. Every public directive and part has a description (the Table and TreeTable directives, ButtonIcon, ButtonLabel, StepList...).

### Documentation

- **API tables:** the default of 1424 inputs showed `...` and their type `InputSignal<T>`: the default is read from the source and the type is `T`.
- **prose:** about 40 sentences named inputs, properties or methods that do not exist (`filterInputProps`, `move*ButtonProps`, `reorderableRows`, `expandableRowGroups`, `virtualScrollerOptions`, `showAll`...). They name the real API or are removed. Overlay `hideOnEscape` and `autoZIndex` had wrong defaults.
- **examples:** no deprecated markup left in the examples: `pButton` `label`/`icon` become `pButtonLabel`/`pButtonIcon`, Message `text` becomes content, `responsiveLayout` and `pTemplate` are gone (except Tree and OrganizationChart node templates). The frozen rows Table example did not import `ButtonModule`.
- **dynamicdialog:** the examples crashed (`Cannot read properties of null (reading 'onClose')`) when `open` was called while the same dialog was open: `open` returns `null` then, which the examples now handle and the Open section explains.
- **generated example code:** the code shown under each example, opened in StackBlitz and given to LLMs, is now built from the example's own source instead of being rebuilt with regular expressions. 136 of the 841 generated examples did not compile (missing `FormBuilder` fields and imports, duplicate identifiers, imports from the wrong entry point); 78 lost what sat next to the deferred demo (a `p-toast`, the `p-context-menu` a table points to), 66 used `MessageService` or `ConfirmationService` without providing them. A CI test type-checks every generated example.
- **examples:** fixed the examples strict template checking rejects (strict templates are the Angular default): Table sub header grouping and Table template used `p-tag`, `p-button` and `ngModel` without importing them, FileUpload removed files with an undefined index, TreeTable frozen columns passed an undefined row node, the Table filter templates two-way bound a read-only template variable, the ContextMenu and DataView sorting examples bound undeclared members. PrimeFlex classes and Vue bindings left in a few examples are replaced.
- **examples:** every example has accessible names: icon-only buttons have `ariaLabel`, fields have a label (the FocusTrap and MultiSelect float label examples set `id` instead of `inputId`, so their labels named nothing), images have `alt`, charts, meters and progress bars a name. The Button accessibility section showed `aria-label` on `p-button`, which never reached the button: it is `ariaLabel`.
- **site:** accessible names in the top bar, a `main` landmark, pinch zoom allowed, keyboard-scrollable code blocks.
- **cards:** the DynamicDialog card describes `DialogService` and its classes.

## 22.5.0 (2026-11-22)

A guide for AI coding agents and component cards shipped in the package, and a `check` command for templates.

### Features

- **AI coding agents:** `@exhaustive-ui/core` ships `AGENTS.md`, a guide for AI coding agents (rules, setup, the PrimeNG habits to drop), and a card per component in `llms/cards/`: import, canonical tag, the inputs the examples use, outputs, every template with the context it receives, one example. Agents read them from `node_modules`, for the installed version. Both are also published at `/llms/AGENTS.md` and `/llms/cards/<name>.md`, and `llms.txt` links to the cards.
- **mcp:** `get_component` returns the component card first. The Agent Skill bundles the cards.
- **mcp:** new `npx @exhaustive-ui/mcp check` command: validates every template of a project, with file and line (PrimeNG imports and tags with their replacement, unknown, miscased or deprecated inputs, invalid values, inputs removed in v22, template names the component does not have, legacy `pTemplate`). Exits with 1 on errors.

### Bug Fixes

- **mcp:** `validate_usage` knows the components documented on another page (InputIcon, InputGroupAddon, OverlayBadge, AvatarGroup, ButtonGroup...) and the `pBind`, `p-motion` and `pTemplate` directives, accepts the Angular signal forms and validator directives (`formField`, `minlength`, `maxlength`, `email`) and `let-` variables, and reports inputs written with the wrong case (`datakey`), which Angular does not bind.
- **manifest:** the templates of CellEditor, TreeTableCellEditor, TabList and TabPanel are listed.

### Documentation

- Examples fixed by the new check: the PickList filter example used a `#option` template that does not exist (`#item`); the Galleria examples bound `[(value)]` without a `valueChange` output; RadioButton examples bound a `label` input it does not have; InputNumber `spinnerMode`, Password `type` and FileUpload `label` were not inputs; the Checkbox "label" section, not shown on the site, described a `label` input that does not exist and is removed. A CI test runs the check on every example.

## 22.4.0 (2026-11-22)

Template contexts checked against the code, with the wrong ones fixed.

### Documentation

- **templates:** the context of every template is checked against what the component passes. Fixed:
    - Dialog and ConfirmDialog `#header` receive `ariaLabelledBy`, the id to put on your title (`DialogHeaderTemplateContext`, `ConfirmDialogHeaderTemplateContext`).
    - FileUpload `#file` receives the file with `index`, `count`, `first`, `last`, `even` and `odd` (`FileUploadFileTemplateContext`).
    - TreeTable `#body` receives the row node as `$implicit` (`TreeTableRowNode`: `node`, `parent`, `level`, `visible`), not the tree node; `#frozenbody`, `#loader` and the paginator templates have their contexts.
    - The `#paginatordropdownitem` templates of Table, TreeTable and DataView receive the dropdown option (`label` and `value`), not a number, and the DataView paginator state includes `totalRecords`.
    - Table `#groupheader` and `#groupfooter` have their own context (`TableRowGroupTemplateContext`), without `rowgroup` and `rowspan`.
    - BlockUI `#content`, Editor `#header`, Tabs `#previcon` and `#nexticon` and TabPanel `#content` receive no context (`void` instead of `any`).
- **tests:** a new CI test compares, for each template, the keys the component passes with its context type.

## 22.3.0 (2026-11-22)

Kebab case names for every component, and a template API reference read from the code.

### Features

- **naming:** every component element now has a kebab case name, `p-` followed by the name of the component with a hyphen between words (`p-date-picker`, `p-input-icon`, `p-tree-table`, `p-tab-list`, `p-sort-icon`…), listed first in its selector. The other spellings (`p-datePicker`, `p-datepicker`…) keep working. The new Naming Conventions guide states the rules for components, directives and templates.

### Documentation

- **api:** the Templates section of the API reference now lists the name written in `<ng-template #name>`, read from the code. It was derived from the property name, which gave wrong names (`disableddate` for `#disabledDate` on DatePicker, `checkboxicon` for `#icon` on Checkbox, `sourceheader` for `#sourceHeader` on PickList, `template` for `#message` on Toast…).
- **table, treetable:** their 29 and 26 templates are documented, with typed contexts (`TableBodyTemplateContext`, `TableColumnsTemplateContext`, `TableExpandedRowTemplateContext`…). Splitter `#panel`, OrganizationChart `#togglericon` and the CellEditor `#input` and `#output` templates are documented too.
- **types:** the `<Component>Templates` interfaces no longer list templates the components do not read (Chip `content`, DataView `gridicon` and `listicon`, MegaMenu `menuicon`, OrderList `clearicon`, TreeSelect `closeicon`), and Table `#headergrouped` now works as an `ng-template` reference, not only as `pTemplate`.
- **examples:** all the examples use the kebab case element names. This fixed three demos that rendered nothing: the DatePicker template demo used `p-calendar`, and two TreeTable demos misspelled `p-treeTableSortIcon` and `p-treeTableCellEditor`.
- **tests:** the CI now checks that every template of every component is documented under its real name, and that component and directive names follow the conventions.

## 22.2.0 (2026-11-22)

A new FileInput component to select, validate and upload files.

### Features

- **fileinput:** new `FileInput` component (`p-file`), next to `FileUpload`, which stays available. Files are added from the file picker, by drag and drop, folders included, or by pasting them. Each file is validated (`accept`, `minFileSize`, `maxFileSize`, `maxFiles`, `maxTotalSize`) and uploaded in its own request with its own progress, to an `url` or through an `uploadHandler`, at most `concurrency` at a time, with cancel and retry. Three variants: `list`, `images` (a grid of thumbnails with a cover) and `avatar`. It works with template-driven forms, reactive forms and Signal Forms, shows the files already on the server (`existing`), has `small` and `large` sizes, `dropzone` and `item` templates, replaceable texts through `labels`, and announces changes to screen readers. Theming through the new `fileinput` design tokens in the four presets.

### Documentation

- **fileinput:** documentation page with 16 sections, the API reference and the pass-through options. The API generator now handles function type aliases.

## 22.1.0 (2026-11-22)

A simpler design for SelectButton and ToggleButton.

### Theming

- **selectbutton, togglebutton:** a simpler design in all four presets. Options sit in a single outlined group, like the other form fields, and the selected option is filled with the primary color. Aura drops its grey track and raised thumb; Lara, Nora and Material replace the tinted highlight. Inside a SelectButton, the selected option now shows its border on both sides. To keep the previous look, override the `togglebutton` tokens in your preset (`checkedBackground`, `checkedColor`, `checkedBorderColor`).

## 22.0.1 (2026-11-22)

New `migrate-from-optimus` schematic, and migration guides from PrimeNG and from Optimus UI.

### Features

- New `migrate-from-optimus` schematic: `ng generate @exhaustive-ui/core:migrate-from-optimus` moves an Optimus UI v2 workspace to ExhaustiveUI. It swaps the `@openng/optimus-ui*` packages for their `@exhaustive-ui/*` counterparts (`@openng/icons` stays), rewrites imports, dynamic imports, `require()`, stylesheets and `angular.json`, renames `provideOptimus`, `Optimus`, `OptimusConfigType` and `OPTIMUS_CONFIG`, renames the `optimus` CSS layer in the configuration and the stylesheets, and reports what is left with the file and line. It shares its engine with `migrate-from-primeng`.
- `ng add` refuses an Optimus UI workspace, as it does a PrimeNG one, and points to `migrate-from-optimus`.

### Fixes

- `migrate-from-primeng` and `migrate-from-optimus`: with `cssLayer: true`, or a `cssLayer` without a `name`, the library's default layer (`primeng`, `optimus`) is renamed `exhaustive` in your stylesheets too, as ExhaustiveUI's default layer is.
- `ng add` no longer tells PrimeNG users to run `@exhaustive-ui/core@1:migrate-from-primeng`, a version that was never published.

### Documentation

- New [PrimeNG migration guide](https://exhaustive-ui.com/migration/primeng): the steps from PrimeNG v21 (including the `--force` the Angular 22 update needs while `primeng` is installed), everything `migrate-from-primeng` changes, the manual checks, and what changes in v22. It replaces the link to Optimus UI's archived guide, on the home page, in the menu and in the installation, FAQ and update pages, and is the page the schematic's report points to.
- New [Optimus UI migration guide](https://exhaustive-ui.com/migration/optimus): the steps with `migrate-from-optimus`, what it changes (packages, imports, configuration API, CSS layer), then the v22 migrations.
- Both guides are in the LLM docs (`get_guide("primeng")`, `get_guide("optimus")`) and the agent skill; the `migrate_from_primeng` MCP prompt follows them.
- Home page: Angular 22, Full Signals, Modern Angular and Tailwind CSS 4 features, and a "Migrate from Optimus UI" link next to "Migrate from PrimeNG". The installation and FAQ pages cover Optimus UI. The contribution guide and `CONTRIBUTING.md` welcome contributions written with AI coding agents.

## 22.0.0 (2026-11-22)

ExhaustiveUI v22 is the first major of the fork, and its first stable release. It requires Angular 22 and moves the whole library to the Angular Signals API. The public API is frozen for the v22 line: minor releases add features and fixes without breaking changes. The alphas and release candidates below lead up to it. This section sums them up.

### Since 22.0.0-rc.3

- New [migration guide to v22](https://exhaustive-ui.com/migration/v22): update steps from an ExhaustiveUI prerelease, PrimeNG v21 or Optimus UI, every migration and the cases it reports, code that uses a component instance, OnPush, the removed API, and the behavior and type changes. It is also published in the LLM docs (`get_guide("v22")` in the MCP server) and bundled in the agent skill, and the `update_to_v22` MCP prompt follows it.
- `migrate-from-primeng` no longer warns that it is deprecated and tells you to install `@exhaustive-ui/core@1`, a version that was never published. The schematic is maintained on this line.
- LLM docs: guide pages keep their headings, lists, links and every code example, in the order of the documentation site.

### Upgrade

```bash
ng update @angular/core@22 @angular/cli@22
ng update @exhaustive-ui/core@22
```

The [migration guide to v22](https://exhaustive-ui.com/migration/v22) walks through the whole update.

`ng update` rewrites your templates and code with nine migrations. It reports anything it cannot rewrite safely, such as programmatic access or conflicting bindings, with the file and line.

- `styleclass-to-class`: `styleClass`/`[styleClass]` becomes `class`/`[class]` on the ~60 components whose deprecated `styleClass` was removed. These include Tag, Card, Select, Table, DatePicker and Panel.
- `renamed-inputs`: renames deprecated input aliases.
  - Drawer: `showCloseIcon` becomes `closable`.
  - Paginator: `dropdownAppendTo` becomes `appendTo`.
  - Password: `maxLength` becomes `maxlength`.
  - AutoComplete: `minLength` becomes `minQueryLength`.
  - TreeSelect: `containerStyleClass` and `containerStyle` become `class` and `style`.
  - TreeTable: `virtualRowHeight` becomes `virtualScrollItemSize`.
  - Listbox, MultiSelect: `filterPlaceHolder` becomes `filterPlaceholder`.
  - ImageCompare: `ariaLabelledby` becomes `ariaLabelledBy`.
  - Drawer: `ariaCloseLabel` becomes `closeAriaLabel`.
  - Dialog: `content`, the old public name of the header template, becomes `headerTemplate`.
  - pButton, pButtonLabel, pButtonIcon, pBadge, pInputText, pTooltip (on any element): the `pt*` pass-through aliases become `p*PT`, and pBadge `size` becomes `badgeSize`.
- `renamed-outputs`: renames outputs to the name the other components use. The payloads are unchanged.
  - OrderList: `onFilterEvent` becomes `onFilter`.
  - Table: `selectAllChange` becomes `onSelectAllChange`.
  - MultiSelect: `onPanelShow`/`onPanelHide` become `onShow`/`onHide`.
- `renamed-templates`: the MultiSelect `removetokenicon` template becomes `chipicon`.
- `remove-dead-inputs`: removes bindings of about eighty inputs that had already stopped doing anything. Examples are the old `*TransitionOptions`, `autoZIndex`/`baseZIndex` on sub menus, Table `frozenColumns`/`frozenWidth`, the ConfirmDialog aria labels and the `trackBy` inputs of DataView, OrderList and PickList.
- `remove-dead-outputs`: removes Overlay `onAnimationStart`/`onAnimationDone` and MenubarSub `menuFocus`/`menuBlur`/`menuKeydown`.
- `config-overlay-options-signal`: `Exhaustive.overlayOptions` is a signal. Assignments become `.set()` and reads become calls.
- `removed-exports`: `Password_VALUE_ACCESSOR` becomes `PASSWORD_VALUE_ACCESSOR`, and the removed `<p-inplacedisplay>`/`<p-inplacecontent>` wrappers become `<span>`.
- `config-input-style-to-variant`: the global `inputStyle` option becomes `inputVariant`, in `provideExhaustive()`/`setConfig()` objects and on the `Exhaustive` service.

A workspace that just switched from PrimeNG (`migrate-from-primeng`) or from Optimus UI did not go through `ng update`. It runs the same migrations with:

```bash
ng update @exhaustive-ui/core --migrate-only --from=3.0.0
```

### Breaking changes

- **Angular 22 is required.** The peer dependencies are `^22.0.0`.
- **Signals API.** Every component and directive now uses `input()`, `model()`, `output()`, `computed()` and signal queries. No `@Input`, `@Output`, `@ViewChild` or `@ContentChild` decorator is left. Templates bind as before, but code holding a component instance must change:
  - Read inputs by calling them: `table.first()`, not `table.first`.
  - Write two-way properties with `.set()`: `drawer.visible.set(true)`.
  - Value plus change-event pairs became `model()`. This covers `first`, `rows` and `selection` on Table and TreeTable, and `visible` on Dialog and Galleria, among others. `[(x)]` keeps working.
- **OnPush change detection** for every component except Table, TreeTable and DynamicDialog. Those three stay Eager on purpose, because they render consumer objects mutated in place. Give OnPush components new arrays and objects, or signals, instead of mutating bound data.
- **Removed inputs and outputs**: see the migrations above.
- **Removed TypeScript API** (no migration, the compiler points at each use): `OverlayOptions.showTransitionOptions`/`hideTransitionOptions`, `DynamicDialogConfig.rtl`/`transitionOptions`, and the deprecated `classNames`, `createStyleAsString`, `createStyleTag`, `mergeKeys` utils and the theme service's `getDirective`.
- **TreeTable**: the selection change can fire once per intermediate step while a checkbox propagates.
- **ConfirmPopup**: an `accepticon`/`rejecticon` template now replaces the confirmation's `acceptIcon`/`rejectIcon` class instead of rendering next to it, as ConfirmDialog already did.

### Changes

- Built-in `@if` / `@for` / `@switch` control flow everywhere. No `*ngIf`, `*ngFor` or `ngSwitch` is left.
- Rows are reused instead of recreated when data is replaced, and the library no longer triggers any NG0955/NG0956 dev warning. This covers:
  - the option rows of Select, MultiSelect, Listbox and AutoComplete;
  - the menu items of TieredMenu, ContextMenu, Menubar, MegaMenu, PanelMenu, Menu and Breadcrumb;
  - the page links of Paginator;
  - the day, month and year cells of DatePicker.

### Fixes

- Galleria:
  - `pTemplate="item"` renders the main item.
  - `#ref` templates work alongside `pTemplate`s.
  - Thumbnail swipe works.
  - Autoplay stops on destroy.
- PickList: the "Move Bottom" label and icon are fixed, and `keepSelection` works when moving items left.
- OrderList: the filter is wired to the inner Listbox, so `onFilterEvent`, `filterMatchMode`, `ariaFilterLabel` and `resetFilter()` work.
- ConfirmDialog: `breakpoints` works.
- PanelMenu: Home/End keyboard navigation works.
- ContextMenu: the mobile class is applied.
- CascadeSelect:
  - `optionDisabled` and the group icon work in nested levels.
  - No hide timer runs after destroy.
- ToggleButton: `autofocus` works, and blur marks the control as touched.
- SelectButton: `autofocus` focuses the first option.
- Table: header cells of resizable columns can be dragged again to reorder columns, and reordering after a resize keeps every column's width instead of collapsing one to 0 (optimus-ui#187, #178).
- AutoFocus: the native `autofocus` attribute is only rendered when autofocus is on; p-button and the other components no longer carry it by default (optimus-ui#251).
- FilterService: the "Date is after" constraint no longer erases the time of the row's Date (optimus-ui#373).
- InputOtp: Tab, Enter and the other named keys keep working, so focus can leave the field and Enter submits the form (optimus-ui#340).
- Accordion: arrow, Home and End keys work again in inputs and textareas placed inside a panel (optimus-ui#608).
- Textarea: no longer crashes with an `NgControl` that has no `valueChanges`, as provided by Angular Signal Forms (optimus-ui#203).
- 170 medium-severity bugs inherited from Optimus UI, across Table, DatePicker, the tree, select, input, overlay and menu components and the theming engine: see 22.0.0-alpha.10.
- 108 low-severity bugs inherited from Optimus UI, plus a Splitter listener leak: see 22.0.0-alpha.11.

### Tooling and documentation

- Tailwind CSS v4 is the recommended version: the documentation site and its StackBlitz projects use it, the `@exhaustive-ui/tailwindcss` v4 stylesheet matches the v3 plugin, and `migrate-from-primeflex` produces v4 class names. The v3 plugin is still published.
- New package: `@exhaustive-ui/mcp`, an MCP server for coding agents. It serves the component API, the guides and the examples from the live documentation site. Its `validate_usage` tool checks templates and names the replacement of every input removed or renamed in v22. Its prompts include `update_to_v22`.
- The `exhaustive-ui` agent skill (`npx skills add https://exhaustive-ui.com`) describes the v22 conventions and bundles the update guide.
- The documentation moved to https://exhaustive-ui.com. The old exhaustive-ui.e-xiste.com redirects there.
- Packages are published with npm trusted publishing and carry provenance attestations.

## 22.0.0-rc.3 (2026-11-22)

Third release candidate of 22.0.0, and the last planned before the stable release: the public API is frozen for the v22 line. The 194 [Optimus UI](https://github.com/openng-org/optimus-ui/issues) bugs that could not be confirmed by reading the code, and the 50 remaining low-severity ones, were each turned into a test in a real browser. About 85 were still present and are fixed below; about 100 already worked and most keep their test as a regression test. The others are feature requests, need a browser or a screen reader the tests cannot drive (Firefox, Edge, iOS, NVDA, VoiceOver), or need a redesign: virtual lists taller than the browser's maximum element height (#176, #336), row heights of a TreeTable with frozen columns (#933, #731), the overlay width with virtual scroll (#158), Signal Forms showing invalid before interaction (#162, #202) and ToggleSwitch sizes (#86). The issue numbers are Optimus UI's.

### Breaking changes

API cleanup before the 22.0.0 freeze. `ng update` applies the migrations named below.

- Removed inputs that did nothing (`remove-dead-inputs` deletes their bindings): Stepper `transitionOptions`, AutoComplete `autoHighlight`, Listbox `searchLocale`, DataView `gridStyleClass` and `trackBy`, OrderList `trackBy` and `header` (use the `header` template), PickList `trackBy`, `sourceTrackBy` and `targetTrackBy`, ToggleSwitch `size`, SelectButton `tabindex`, ConfirmPopup `baseZIndex`, and the TreeTable sort icon's `ariaLabelAsc`/`ariaLabelDesc`.

- Renamed to the name the other components use (`renamed-inputs` and the new `renamed-outputs` migration rewrite the bindings):
  - Listbox, MultiSelect: `filterPlaceHolder` becomes `filterPlaceholder`.
  - ImageCompare: `ariaLabelledby` becomes `ariaLabelledBy`.
  - Drawer: `ariaCloseLabel` becomes `closeAriaLabel`.
  - OrderList: the `onFilterEvent` output becomes `onFilter`.
  - Table: the `selectAllChange` output becomes `onSelectAllChange`. A `[(selectAll)]` two-way binding is reported: bind `[selectAll]` and `(onSelectAllChange)="selectAll = $event.checked"`.
  - MultiSelect: the `onPanelShow`/`onPanelHide` outputs become `onShow`/`onHide`.

  The event payloads are unchanged, so handlers that read `$event` keep working.

- Configuration: the global `inputStyle` option (deprecated since v20) is removed, use `inputVariant` (same values). The new `config-input-style-to-variant` migration renames it in `provideExhaustive()`/`setConfig()` objects and on the `Exhaustive` service.
- TypeScript-only removals, with no migration (the compiler points at each use):
  - `OverlayOptions.showTransitionOptions`/`hideTransitionOptions` and `DynamicDialogConfig.rtl`/`transitionOptions`: nothing read them. Use `motionOptions`.
  - `@exhaustive-ui/utils`: `classNames` (use `cn`), `createStyleAsString` (use `createStyleMarkup`), `createStyleTag` (use `createStyleElement`), `mergeKeys` (use `deepMerge`).
  - `@exhaustive-ui/styled`: `getDirective` on the theme service (use `getComponent`).

- Directives: the deprecated pass-through aliases `ptButtonDirective`, `ptButtonLabel`, `ptButtonIcon`, `ptBadgeDirective`, `ptInputText` and `ptTooltip` are removed, use `pButtonPT`, `pButtonLabelPT`, `pButtonIconPT`, `pBadgePT`, `pInputTextPT` and `pTooltipPT`. pBadge's deprecated `size` is removed, use `badgeSize`. `renamed-inputs` now also matches attribute directives on any element and renames these bindings (`size` only on plain elements, where it sized the badge).

- MultiSelect: the deprecated `removetokenicon` template is removed, use `chipicon` (same context). The new `renamed-templates` migration renames `#removetokenicon` and `pTemplate="removetokenicon"` inside `p-multiselect`.

- Dialog: the header template input is public as `headerTemplate`, like `contentTemplate` and `footerTemplate`. It was exposed under the name `content`, so `[content]` set the header. `renamed-inputs` turns a `[content]` binding on `p-dialog` into `[headerTemplate]`.

- Exports (the new `removed-exports` migration updates the imports):
  - Password: `Password_VALUE_ACCESSOR` is renamed `PASSWORD_VALUE_ACCESSOR`, like the other value accessors. The unused `MapperPipe` is removed.
  - Inplace: the empty `InplaceDisplay`/`InplaceContent` wrapper components are removed. Inplace projects the `pInplaceDisplay`/`pInplaceContent` attributes; the migration turns `<p-inplacedisplay>`/`<p-inplacecontent>` into `<span>` and drops them from imports.
  - No longer exported from their entry point (imports are reported): the `SelectItem` option component of Select (the `SelectItem` interface of `@exhaustive-ui/core/api` is unchanged), Menu's `SafeHtmlPipe` (also dropped from `MenuModule`), `RadioControlRegistry` and `MenubarService`.
  - The sub components that render the inside of a component (`ContextMenuSub`, `TieredMenuSub`, `MenuItemContent`, `MultiSelectItem`, `ToastItem`, `TableBody`, `TTBody`, `UITreeNode`, the Galleria parts...), `PARENT_INSTANCE` and the pre-signals helpers of `@exhaustive-ui/core/utils` are tagged `@internal`: they stay exported in v22 but are not public API.

- AvatarGroup and InputGroupAddon: the `styleClass` input is removed, since `class` already worked on them. The `styleclass-to-class` migration now covers `p-avatar-group`/`p-avatarGroup`/`p-avatargroup` and `p-inputgroup-addon`/`p-inputGroupAddon`.

### Features

- InputMask: a backslash escapes a mask character, e.g. `+\9 999` (#911).
- Password: `mediumRegex` and `strongRegex` on the `pPassword` directive (#953).
- Tree: `onNodeDrop` reports `dropPosition` (`'before' | 'inside' | 'after'`) (#851).
- Accordion: `accordion.header.focus.background` token, used by the Material preset (#237).
- FloatLabel and IftaLabel follow the `small` and `large` sizes of the field they wrap (Select, MultiSelect, CascadeSelect, TreeSelect, DatePicker, InputNumber, AutoComplete, Password, InputMask, Textarea, `pInputText` with `pSize`): the label inset and font size match the text, and the `in` variant and IftaLabel resize their vertical padding. Before, a small Select under `variant="in"` lost the room for its floated label, which then overlapped the value. New `sm`/`lg` tokens in the floatlabel and iftalabel sets of the four presets; InputText and the multiple AutoComplete also set the `p-inputfield-sm`/`p-inputfield-lg` size classes. The default size is unchanged.

### Fixes

- Deprecation notes: OrganizationChart `preserveSpace` is no longer marked deprecated (it works and stays), Inplace `closeIcon` now points to the `closeicon` template instead of `class`, and the pButton directive's `buttonProps` note says that the `buttonProps` of p-button is not deprecated.
- Message: `[style]` reaches the host element. A `style` input that nothing read captured the binding and dropped it; the input is removed.
- PickList: `ariaSourceFilterLabel` and `ariaTargetFilterLabel` label the filter inputs. OrderList: `ariaLabelledBy` reaches the list, through a new Listbox `ariaLabelledBy` input. TreeTable: `virtualScrollDelay` is passed to the scroller in lazy mode, as Table does. The three inputs were ignored.
- Table:
  - virtual scroll: frozen rows stay sticky (#432), the header keeps its background (#281), a runtime scroll height is kept (#365), rows render in a container sized after the first render (#269), one group header per group with expandable row groups (#783);
  - frozen columns: body cells paint above the scrolled content (#232), cells after a frozen cell spanning several header rows are placed correctly (#711);
  - sticky row group headers follow the header height (#208); rows stay still while a column is dragged (#231); the column resize indicator stays within a table of fractional height (#95);
  - filters: the menu overlay is placed again when a rule is added or removed (#210), a typed text or number filter applies on blur (#862), a reused row no longer opens the editor of the edited cell (#537);
  - a lazy table no longer reloads when the app writes the sort it received back into `sortField`/`sortOrder` (#712);
  - stack layout hides the column titles above the breakpoint (#814); gridlines rules no longer leak into tables nested in a cell (#951).
- TreeTable: expanding or collapsing reuses the rendered rows (#539), nodes stay expanded across filtering and the expand events receive the original node (#250, #402, #942), a cell keeps editing while its overlay component is used (#194), a column resize finishes in a scrollable table without colgroup (#94).
- Tree and TreeSelect: a screen reader activating a treeitem selects it (#115), a custom-height drop point stays open while hovered (#77), parent checkboxes refresh in virtual scroll (#55, #923), the selection is written once per checkbox click (#836), selected nodes stay serializable in form values (#238, #674).
- Scroller (every virtual list):
  - the spacer ends at the last item instead of one viewport below (#1755);
  - the auto size is measured again after the new range renders and keeps the scroll position (#647, #182, #659), and shrinks to a list shorter than the viewport (#444, #656);
  - a lazy list requests every page up to the current one on the first request (#682) and the current pages when initialized again while scrolled (#686);
  - `scrollToIndex` reaches its index when called before the spacer or the viewport is laid out (#22);
  - items not loaded yet no longer log NG0955; a destroyed scroller no longer throws NG0205.
- Select, MultiSelect, Listbox: PageUp/PageDown move the focus by a page (#721, and the keys were swapped in Listbox); a selected option with a `null` value fills the Select (#156); MultiSelect option checkboxes leave the focus order (#382) and a group label click keeps the list scroll (#842); a Listbox flex list stays inside the listbox with a header (#72).
- CascadeSelect: `value` accepts any option value, not only strings, so a whole option object can be bound with strict templates and Signal Forms.
- CascadeSelect: a sublist opens on the left when it would leave the viewport (#328).
- AutoComplete: hovering an option no longer scrolls the list (#320); keys from virtual keyboards that send no code work (#369, #454).
- Angular Signal Forms: `[formField]` compiles with strict templates on every form component (#155); Slider marks the field touched on blur (#175).
- DatePicker: the panel keeps its width in the month and year views (#30), adjacent-month days of a range are highlighted (#379), the touchUI panel is centered (#427), the inline calendar keeps a tabbable day (#845), and destroying it with the touchUI panel open releases the body scroll lock.
- InputNumber: de-AT and other locales with a distinct currency group separator parse correctly (#15); deleting inside a value longer than `maxlength` keeps the caret (#356).
- InputMask restores the caret synchronously after an Android input (#370); InputOtp replaces the character of a filled box (#833); Textarea has no gap under it in an ifta or float label (#213).
- Dialog focuses the `autofocus` field on show (#455) and a modal destroyed while open releases the body scroll lock; DynamicDialog creates dialogs in the DialogService environment injector (#631, #759) and keeps a stable style object (#896); Image releases the scroll lock the same way.
- Overlay follows a fixed target when the page scrolls (#50); Popover keeps its arrow on the target when shifted (#122); Tooltip is placed against the inner element of p-button, p-scrolltop and similar hosts (#700).
- Motion drops a stale enter or leave (#571) and tolerates missing computed styles under jsdom (#479).
- BlockUI keeps its mask inside its target in a Dialog (#385).
- Toast draws its severity and close icons (#190) and Message its close icon, which were never imported.
- RadioButton renders without `ngModel` or a form control (#274).
- TieredMenu positions submenus against their parent item (#335, #421), computes `aria-setsize`/`aria-posinset` once per list (#504) and runs the item command when the menuitem element itself is clicked (#249).
- PanelMenu: the pressed item gets focus (#52), no browser list spacing (#59), ripple on links (#540), tooltips anchored to the item row (#827).
- ContextMenu opens at the pointer in a positioned or transformed container (#809) and at the touch point after a long press (#932), including on iPadOS (`isIOS` detects it).
- Tabs: the next scroll page starts with the tab the next button cut (#124). Stepper: inactive panels have no height with a theme preset loaded. Accordion: wide content scrolls instead of overflowing (#146). Panel restores the `tabindex` of its content when expanding (#612). OrderList move buttons work after a drag and drop (#5).
- Badge: a `[size]` on the component pBadge sits on no longer reaches the badge (#715). Carousel removes its responsive style element on destroy. Editor shows a value written while detached (#815). `DomHandler.getParents` crosses shadow roots (#172). Lara DataView radius matches its header and footer (#261).

### Documentation site

- `/templates`, the removed Templates page, now redirects permanently to the home page.
- Import sections show standalone imports (#353).
- The 23 form component pages have a Signal Forms example next to the Template Driven and Reactive Forms ones: the same form written with `form()`, the validators of `@angular/forms/signals` and `[formField]`, with its messages shown once the field is touched or the form submitted. The code shown and opened in StackBlitz imports the Signal Forms API.

### Tests

- The unit test files share one browser document: a setup file now resets the theme state, the DOM, the body scroll lock and the window scroll after each file, so the full suite passes reliably.

## 22.0.0-rc.2 (2026-11-21)

Second release candidate of 22.0.0. It fixes two crashes found by clicking through every demo of the documentation site with 22.0.0-rc.1.

### Fixes

- Badge: `pBadge` on a component whose template starts with a comment, such as `p-avatar`, no longer throws a `HierarchyRequestError` that left the avatar empty; the badge is attached to the component host.
- Menubar: an item command that navigates away no longer makes the destroyed menubar emit `onBlur` (NG0953).

### Documentation site

- The PrimeNG announcement moved from the banner above the home page to the home footer.
- The Sparked template is no longer showcased: the Templates page, its menu entry, the home page section and the footer links are removed.
- Every component page was opened in a browser with its demos clicked through; besides the two fixes above, this fixed the markdown links of Textarea, Drag and Drop, Focus Trap and ClassNames, the Textarea theming tab, and the missing home page screenshots on small screens.

## 22.0.0-rc.1 (2026-11-21)

First release candidate of 22.0.0. It fixes 14 of the 16 medium-severity [Optimus UI](https://github.com/openng-org/optimus-ui/issues) bugs set aside in 22.0.0-alpha.10. Each one has a regression test; the issue numbers are Optimus UI's. #593 (Popover in a Dialog with `appendTo`) was already fixed and now has tests. #731 (one table for screen readers in a scrollable TreeTable) needs a redesign of the scrollable TreeTable and stays open.

### Behaviour changes

- Overlays: the viewport size used to place overlays excludes the page scrollbars, so overlays at the right edge no longer go under the vertical scrollbar. TieredMenu, Menubar, ContextMenu and CascadeSelect submenus no longer subtract the scrollbar width a second time (#1926).
- Select: a Select inside a disabled `<fieldset>` is disabled, except inside the fieldset's first `<legend>`, as for native controls (#366).
- PickList: moving items sets `source` and `target` to new arrays and emits `sourceChange`/`targetChange`, so `[(source)]`/`[(target)]` bindings follow (#260).

### New translation keys

- `aria.columnMoved` and `aria.rowMoved` (default `Column moved to position {position} of {total}` and `Row moved to position {position} of {total}`), translated in the 62 languages of `@exhaustive-ui/locale`. Table announces them in a polite live region after a column or a row is moved with the keyboard. A custom `aria` translation without these keys falls back to the English text.

### Fixes

- Table: columns and rows can be reordered with the keyboard (Ctrl/Cmd + arrows) and rows with a touch on the handle; the caption names the table through `aria-labelledby`; frozen columns share one resize listener and one ResizeObserver, repositioned once per frame, instead of one per cell (#13, #960, #100, #387, #426, #784).
- TreeTable: frozen columns are laid out from the inline start in right-to-left pages (#417).
- DatePicker: time picker changes are announced to screen readers (#627).
- Forms: `writeValue` called from an effect no longer makes the effect track the component's internal signals (#480).
- Styles: components inside a `ViewEncapsulation.ShadowDom` host get their styles, which are copied into the shadow root and kept in step (#802).
- SSR: host and root PassThrough attributes (`data-pc-*`, `pt.root`, `pt.host`) are rendered on the server (#2083).
- PassThrough: the global `panelmenu` and `cascadeselect` options reach the items of PanelMenu sub lists and the options of CascadeSelect, as was done for MegaMenu (#32). TieredMenu was checked and already applied them; its test now opens a submenu.

## 22.0.0-alpha.12 (2026-11-21)

### Tailwind CSS v4

- The documentation site and its StackBlitz projects now use Tailwind CSS v4, through `@tailwindcss/postcss` and the CSS configuration (`@import 'tailwindcss'`, `@theme`, `@custom-variant`) instead of `tailwind.config.js`. Tailwind v4 is the version the docs recommend; the v3 plugin is still published and documented.
- `@exhaustive-ui/tailwindcss` (v4 stylesheet) now generates the same utilities as the v3 plugin. Checked by compiling all 681 plugin classes with both and comparing the declarations:
  - `animate-delay-*` produced invalid CSS (`75 ms`, with a space) and had no effect.
  - The animation utilities accept arbitrary values again: `animate-delay-[123ms]`, `animate-duration-[2s]`, `fade-in-[0.3]`, `zoom-in-[0.9]`, `spin-in-[-45deg]`, `slide-in-from-t-[10px]`.
  - `slide-in-from-*` and `slide-out-from-*` accept fractional steps (`0.5`), fractions (`1/2`), `px` and `full` again.
- `@exhaustive-ui/tailwindcss` exports `./v4` and `./v4/*`, so `@import '@exhaustive-ui/tailwindcss/v4/index.css'`, which the `migrate-from-primeng` schematic writes for `tailwindcss-primeui/v4/index.css`, resolves.
- `migrate-from-primeflex` produces Tailwind v4 class names when the workspace uses Tailwind v4 or does not have Tailwind yet: v4 renamed the shadow and border-radius scales one step down, so `shadow-1` now becomes `shadow-xs` and `border-round-sm` becomes `rounded-sm`. Workspaces on Tailwind v3 keep the v3 names. The new `tailwindVersion` option (3 or 4) overrides the detection.
- Docs: the Tailwind guide marks v4 as the recommended version and its v3 important-modifier example uses the v3 prefix syntax (`!p-8`). The PrimeFlex guide warns that `pf2tw` produces v3 class names. The agent skill describes the Tailwind setup.

## 22.0.0-alpha.11 (2026-11-21)

Fixes for 108 low-severity bugs reported on [Optimus UI](https://github.com/openng-org/optimus-ui/issues) that still affected ExhaustiveUI. Each one has a regression test, except documentation fixes, which are checked by the docs build. The issue numbers are Optimus UI's.

### Behaviour changes

- TieredMenu: with `autoDisplay`, submenus open on hover from the start, without a first click, as documented (#655). A tap on a touch screen still opens them on the click.
- ContextMenu: showing a context menu closes any other one that is open (#359).
- Select, MultiSelect and CascadeSelect use the SVG spinner of Button as their default loading icon, instead of the `pi-spin` icon class (#1600).
- InputText: when `[invalid]` is bound, it alone decides the invalid style; the automatic `ng-invalid.ng-dirty` border no longer applies on top of it (#372).
- InputNumber: a keystroke that would make the formatted value longer than `maxlength` is rejected instead of truncating the text (#362). The native `min`/`max` attributes are gone; the bounds stay in `aria-valuemin`/`aria-valuemax` (#326).
- DatePicker: the `data-date` attribute of day cells uses a 1-based month (#215).
- MeterGroup: meter widths use the exact percentage; labels keep the rounded value (#536).

### Type changes

- Table `onFilter`: `filters` is typed `FilterMetadata | FilterMetadata[]`, which is what the table emits (#56).
- TreeTable `TreeTableLazyLoadEvent`: `first` is a `number` and `last` an optional `number`, as in `TableLazyLoadEvent` (#931).
- CascadeSelect `options` is typed as an array (#277, #360).
- Dialog/ConfirmDialog `pt.root` is typed as the options of the root element (#91).
- New exported `ChartDataSelectEvent` type for Chart `onDataSelect` (#394).
- `Confirmation` accepts `draggable` (#60).

### New optional inputs

- Password `readonly` (#235), OrderList `focusOnHover` (#401), TreeSelect `togglerAriaLabel` (#624), Breadcrumb `ariaLabel` (#51). DatePicker `hourFormat` also accepts a number (#309).

### Fixes

- Table: empty message shown once with frozen rows, reorder cursor and indicators, filter menu clear button, active state and spacing, state saved when the selection is set from code, Trusted Types support for the generated column styles, frozen footer background (#121, #589, #132, #377, #222, #467, #542, #573, #327, #186).
- DatePicker: invalid placeholder colour, ISO week numbers, panel realigned when the month changes height, time change on the `defaultDate` day, RTL chevrons, the input icon, the Today button time, year ranges in the year view (#53, #97, #179, #197, #305, #456, #574, #705).
- InputNumber: paste no longer cancelled, decimal steps without floating point artefacts, no dirty state on a blur without edit, ".5" gives 0.5 (#8, #383, #428, #678).
- Select, MultiSelect: touched state while open, disabled option checkboxes, dropdown icon and empty toggle-all, Tab key, custom filter templates, focus after filtering, scroll to the selection with virtual scroll, overlay realigned when the options change (#724, #439, #111, #675, #331, #752, #22, #1841).
- AutoComplete, Listbox, PickList, Tree, TreeSelect, TreeTable: custom clear icon, separator key, `[object Object]` labels, `minQueryLength` with `completeOnFocus`, list and checkbox names, toggle button label, touched state, listener cleanup, virtual scroll indentation (#26, #267, #901, #921, #347, #389, #275, #624, #575, #474, #315).
- Overlays: ConfirmDialog `p-footer`, Drawer `maskStyle`, mask fade-out and close button, FileUpload basic mode icon and drag highlight, Popover flip state and Escape listener, ConfirmPopup `blockScroll` and `dir`, positioned Dialog header click, centered Toast with breakpoints (#290, #488, #69, #273, #123, #876, #398, #405, #557, #648, #447, #469).
- Menus and layout: Card layout, MegaMenu global pass-through, PanelMenu root items and separators, Tabs scroll into view and active bar, ContextMenu hidden icon focus, Menu hidden separators, Paginator "All" option, Fieldset labelling, Stepper as a BlockUI target (#28, #32, #183, #635, #199, #697, #323, #518, #703, #766, #885).
- Form inputs: icon-only ToggleButton, disabled ToggleSwitch tooltip and ARIA, Editor colour picker and toolbar tokens, pPassword strength bar, SelectButton RTL border, NG0955 warning and `p-fluid`, InputGroup button height, IconField `iconPosition="right"`, FloatLabel over a select placeholder, Slider passive touch events (#68, #90, #351, #834, #99, #954, #285, #301, #364, #505, #298, #477, #685, #867, #501, #787).
- Theming: OverlayBadge `dt` and `unstyled`, component-level `dt` css, Lara token references, nested ScrollPanel bars (#18, #633, #1874, #943).
- Splitter: a splitter destroyed during a resize removes its document listeners instead of throwing on the next mouse move (found while fixing the tests).
- Documentation: accessibility class name, setup examples without `provideAnimationsAsync`, Tree multiple selection value, Image in the LLM docs (and so in the MCP server), theme preferences kept across reloads on the docs site (#119, #147, #825, #1867, #1616).

## 22.0.0-alpha.10 (2026-11-20)

Fixes for 170 medium-severity bugs reported on [Optimus UI](https://github.com/openng-org/optimus-ui/issues) that still affected ExhaustiveUI. Each one has a regression test; the issue numbers are Optimus UI's.

### Behaviour changes

- Theming: a token overridden under `colorScheme.light` now wins over the preset's top-level token, as it does in dark mode (#1754). A top-level override passed to `definePreset`, `updatePreset` or `usePreset` still wins over the base preset's `colorScheme.light` value.
- Tooltip honours the global `overlayAppendTo` option (#48).
- A popup TieredMenu gives the focus back to its trigger when an item is picked, as SplitButton (#137).
- Stepper: the `tablist` role is on `p-step-list` (#2, #585). Splitter: the `separator` role is on the focusable gutter handle (#458). FocusTrap sentinels are no longer `aria-hidden` (#418). ConfirmDialog no longer puts `role` on the `p-dialog` host (#694).

### New optional inputs

- DatePicker `ariaDescribedBy` (#494), Splitter `maxSizes` (#615), Button `ariaExpanded` and `ariaControls` (#626), Image `previewAriaLabel` (#381), OrderList `optionLabel` (#443), TreeTable checkbox `ariaLabel` and `ariaLabelledBy` (#262), AutoComplete chip list `ariaLabel` and `ariaLabelledBy` (#348, #625).

### Fixes

- Table:
  - Filtering: negated global filters, menu filters that wait for Apply, constraints kept when filtering by code and recreated on reset, boolean filter clear button and aria label, the filter menu closes on outside clicks and keeps the focus inside (#910, #375, #352, #794, #722, #214, #149, #38, #135, #785, #350).
  - Sorting and paging: the bound array is no longer sorted in place, keyboard multi-sort with Ctrl/Cmd, the page is kept or moved back when the value changes, state without `first`/`rows` restored (#772, #33, #828, #396, #144).
  - Rows: `onRowCollapse` in single expand mode, `loadingbody` with expandable rows, group headers before their first row and with virtual scroll, selectable rows stay tabbable, editable cells reachable from the keyboard and restored on cancel (#378, #899, #517, #159, #604, #594, #248, #846).
  - Columns: frozen columns stay in place on reorder, offsets only count the frozen columns before them, RTL support for frozen columns and drops, widths measured on the last header row, `p-datatable-frozen-column-left` applied (#729, #151, #708, #150, #78).
  - Paginator position classes (#515); sortable headers keep a valid role (#392).
- DatePicker: crashes and parsing (empty range in the year view, day-of-year formats, pasted values), minDate time handling (#35, #143, #839, #388, #889), localized am/pm, the weekday header after a view switch, the day grid after a translation change, inline datepicker marked touched, outside clicks inside a shadow root, and keyboard and screen-reader support of the grid and header (#153, #363, #930, #437, #565, #31, #882, #393, #503, #7, #24, #459, #898).
- Tree, TreeSelect, TreeTable: keyboard context menu, lazy node focus, programmatic expand with virtual scroll, duplicate parents, `onFilter` and the filter text on reopen, partially checked parents on reset and preselection, custom multiple sort per level, checkbox events and updates with `selectionKeys`, keys typed in inputs inside rows (#36, #495, #547, #551, #400, #256, #138, #425, #509, #916, #85, #88, #586, #847, #549, #749).
- Select, MultiSelect, Listbox, AutoComplete, OrderList, PickList: keyboard clear icon, editable input name and focus, body scroll unlocked after a responsive overlay, grouped counts, "null" labels, emptied models, disabled options kept on toggle all, Enter in multiple AutoComplete, readonly chips, `size` in multiple mode, Space and Enter in item templates, double-click in PickList (#253, #462, #265, #306, #330, #857, #14, #824, #869, #908, #830, #294, #299, #559, #737, #915).
- Inputs: InputNumber and InputMask on soft keyboards and Android, InputMask pristine state and partial values, InputOtp on Android keyboards, KeyFilter at the caret, after dead keys and on Android, Slider after a min/max change, Password toggle from the keyboard, Textarea keeps the scroll position, RadioButton groups, SelectButton labels, Quill 2 lists in Editor (#62, #508, #892, #507, #941, #792, #868, #12, #687, #157, #853, #191, #584, #823, #646, #257, #572, #11, #300, #376).
- Overlays: BlockUI before the first block and during unblock, Toast clear all and breakpoints, Tooltip after a scroll, Dialog and Drawer scroll locks with nested modals, Drawer mask, Dialog `appendTo`, labels and focus, ConfirmDialog confirmations from callbacks, `defaultFocus` and `closeButtonProps`, Overlay reopened during its leave animation, Image preview name, Carousel autoplay and tab order, ConfirmPopup arrow, DynamicDialog with a content template (#37, #145, #818, #81, #116, #1934, #1922, #361, #329, #93, #1613, #246, #429, #709, #591, #341, #391, #521, #522, #1951, #381, #793, #324, #671, #84).
- Menus and layout: single tap on TieredMenu and Menubar on touch screens, while a mouse still opens submenus on hover (#2104), Menubar autoHide and submenus inside the viewport, ContextMenu submenus and Escape, Menu popup focus, PanelMenu sub-item badges and frozen models, Tabs keys, `#content` templates and scroll buttons, Accordion boolean attributes, Splitter `minSizes`, pButton variant classes, Panel toggle ARIA (#136, #152, #528, #534, #221, #2092, #61, #282, #619, #181, #255, #588, #445, #569, #626).
- Theming and shared code: component `extend` tokens deep-merged, element-scoped dark mode, global Table PassThrough, FilterService `startsWith`/`endsWith`/`notEquals`, scrollbar measuring, Paginator labels after `setTranslation`, ProgressBar ARIA, ScrollPanel focus ring, ScrollTop in a parent, Scroller `scrollToIndex`, shrinking items and loader, `pi-spin` with a custom Select/CascadeSelect loading icon, Button icon position classes (#163, #670, #25, #220, #316, #224, #634, #2080, #2088, #9, #577, #318, #47, #877).

## 22.0.0-alpha.9 (2026-11-20)

### Fixes

- Table: header cells of resizable columns can be dragged again to reorder columns, and reordering after a resize keeps every column's width instead of collapsing one to 0 (optimus-ui#187, #178).
- AutoFocus: the native `autofocus` attribute is only rendered when autofocus is on; p-button and the other components no longer carry it by default (optimus-ui#251).
- FilterService: the "Date is after" constraint no longer erases the time of the row's Date (optimus-ui#373).
- InputOtp: Tab, Enter and the other named keys keep working, so focus can leave the field and Enter submits the form (optimus-ui#340).
- Accordion: arrow, Home and End keys work again in inputs and textareas placed inside a panel (optimus-ui#608).
- Textarea: no longer crashes with an `NgControl` that has no `valueChanges`, as provided by Angular Signal Forms (optimus-ui#203).

## 22.0.0-alpha.8 (2026-11-20)

- `CONTRIBUTING.md` updated for v22: the v22 code conventions (signals only, OnPush, built-in control flow, migrations for removed or renamed inputs), what a user-visible change must update, the schematics, MCP and docs commands, and how releases are cut.

## 22.0.0-alpha.7 (2026-11-20)

- New `CHANGELOG.md` at the repository root, linked from the README: a summary of 22.0.0 and an entry for every published version.

## 22.0.0-alpha.6 (2026-11-20)

- MCP: `validate_usage` covers every input removed in v22: `styleClass` on all ~60 components and every dead input. A test checks the lists against the `ng update` migrations.
- READMEs updated for v22. The `@exhaustive-ui/core` README no longer pins `migrate-from-primeng` to `@1`.
- Documented `ng update @exhaustive-ui/core --migrate-only --from=3.0.0` for workspaces coming from PrimeNG or Optimus UI.

## 22.0.0-alpha.5 (2026-11-20)

- The agent skill describes v22: Angular 22, the Signals API, OnPush, built-in control flow and the removed inputs. It bundles the update guide.

## 22.0.0-alpha.4 (2026-11-20)

- MCP:
  - `validate_usage` names the replacement of inputs and outputs removed or renamed in v22.
  - New `update_to_v22` prompt.
  - `migrate_from_primeng` states the Angular 22 requirement.
- The update guide is published in the LLM docs (`get_guide("update")`).

## 22.0.0-alpha.3 (2026-11-20)

- The documentation site covers v22:
  - Angular 22 prerequisites;
  - an "Updating to v22" section in the update guide;
  - a new roadmap.
- `DynamicDialogConfig`: the deprecations of the two properties that had no effect are dated v22.0.0 instead of v3.0.0.

## 22.0.0-alpha.2 (2026-11-20)

- Breadcrumb, Menu and Paginator reuse their rows instead of recreating them. No NG0955/NG0956 warning is left in the library.

## 22.0.0-alpha.1 (2026-11-20)

- The documentation moved to https://exhaustive-ui.com, which `@exhaustive-ui/mcp` now reads by default.
- First release published with npm trusted publishing, with provenance attestations.

## 22.0.0-alpha.0 (2026-11-20)

- New version numbering: the ExhaustiveUI major matches the Angular major. This release succeeds 3.0.0-alpha.1. The 3.0.0 alphas are deprecated on npm.
- Peer dependencies accept every Angular 22 release (`^22.0.0`).
- Built-in control flow in the last 15 components that still used `*ngIf`/`*ngFor`.
- The icons, Inplace, Motion and `p-header`/`p-footer` are OnPush.
- Option rows, menu items and DatePicker cells are reused instead of recreated.
- ConfirmPopup icon templates take priority over the icon classes.

## 3.0.0-alpha.1 (2026-11-20, deprecated)

- The whole library runs on the Angular Signals API.
- New `renamed-inputs` migration.
- Galleria, PickList, OrderList, ConfirmDialog, PanelMenu, ContextMenu, CascadeSelect, ToggleButton and SelectButton fixes.
- New `@exhaustive-ui/mcp` package.

## 3.0.0-alpha.0 (2026-11-19, deprecated)

- First release of the fork: Optimus UI's `next` branch rebranded as ExhaustiveUI, published as `@exhaustive-ui/*`.
