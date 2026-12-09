<div align="center">
  <img src="https://exhaustive-ui.com/large-icon.svg" alt="ExhaustiveUI" width="140" />
</div>

# ExhaustiveUI Locale

i18n and l7n locales for the components of [ExhaustiveUI](https://exhaustive-ui.com/), first vendored from the community supported [PrimeLocale](https://github.com/primefaces/primelocale) repository and now completed for every component of the library.

## Installation

```bash
npm install @exhaustive-ui/locale
```

## Usage

Import a locale from its subpath and pass it to the ExhaustiveUI configuration:

```ts
import { de } from '@exhaustive-ui/locale/js/de.js';

provideExhaustive({
    translation: de
});
```

Or import the aggregate `all` export, which contains every locale keyed by language code (e.g. `all.de`):

```ts
import { all } from '@exhaustive-ui/locale';

provideExhaustive({
    translation: all.de
});
```

Or import the raw JSON for a single locale — note that each JSON file wraps its messages under the language-code key, so the messages are at `de.de`, not `de`:

```ts
import de from '@exhaustive-ui/locale/de.json';

provideExhaustive({
    translation: de.de
});
```

The package ships ESM modules (`js/`), CommonJS modules (`cjs/`), and the raw `*.json` files.

## Coverage and review status

Every locale translates all the texts of the components, from the historical keys (filters, dates, `aria`) to the section of each component (`fileManager`, `imageEditor`, `scheduler`...):

- `src/en.json` is the English source of truth. It is generated from the defaults of the code by `pnpm i18n:locale:en`; never edit it by hand.
- The locale tests (`pnpm test:locale`, run in CI) fail when en.json is out of date, or when a locale misses or adds a key, changes a placeholder (`{0}`, `{name}`), breaks an ICU message or lacks a plural category of its language (`Intl.PluralRules`), has an empty text or keeps a text in English. `pnpm i18n:locale:check [lang...]` lists the problems.
- [`review-status.json`](./review-status.json) tells, for each locale, whether a native speaker has reviewed it: `reviewed-by-maintainer` or `translated-needs-native-review`. Most translations were completed by machine and still need a native review.

### Call for native reviews

If you speak one of the languages marked `translated-needs-native-review`, your review is very welcome. Each language has an [open issue](https://github.com/e-xiste/exhaustive-ui/issues?q=is%3Aissue+is%3Aopen+label%3Atranslation) with what to check and its known doubts: read `src/<lang>.json` (or see the texts live in the components of the [documentation](https://exhaustive-ui.com/)), fix what sounds wrong or unnatural, and open a pull request. Mention the language in the title; once a language is reviewed, its status becomes `reviewed-by-maintainer`. Reviewers and contributors are credited in the CHANGELOG.

## Contributing

- Fix or improve a translation in `src/<lang>.json`, then run `pnpm i18n:locale:check <lang>`.
- A text that is the same as English on purpose (a loanword such as "PDF" or "Emoji") goes in [`test/same-as-english.json`](./test/same-as-english.json) under its language.
- A new key is added in the code (its English default), then `pnpm i18n:locale:en` updates en.json, and every locale gets its translation.
- A new language: add `src/<lang>.json` with every key of en.json, and its entry in `review-status.json`.
