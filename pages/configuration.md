# Configuration

Application wide configuration for ExhaustiveUI.

## Provider

The initial configuration is defined by the `provideExhaustive` provider during application startup.

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideExhaustive } from '@exhaustive-ui/core/config';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({ /* options */ })
    ]
};
```

## Dynamic

Inject the `Exhaustive` to your application to update the initial configuration at runtime.

```typescript
import { Component, OnInit } from '@angular/core';
import { Exhaustive } from '@exhaustive-ui/core/config';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

    constructor(private config: Exhaustive) {}

    ngOnInit() {
        this.config.ripple.set(true);
    }
}
```

## Theme

ExhaustiveUI provides 4 predefined themes out of the box; Aura, Material, Lara and Nora. See the theming documentation for details.

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideExhaustive } from '@exhaustive-ui/core/config';

import Aura from '@exhaustive-ui/themes/aura';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({
            theme: {
                preset: Aura,
                options: {
                    prefix: 'p',
                    darkModeSelector: 'system',
                    cssLayer: false
                }
            }
        })
    ]
};
```

## Ripple

Ripple is an optional animation for the supported components such as buttons. It is disabled by default.

```typescript
provideExhaustive({
    ripple: true
})
```

## InputVariant

Input fields come in two styles, default is `outlined` with borders around the field whereas `filled` alternative adds a background color to the field. A theme such as Material may add more additional design changes per each
variant.

## OverlayAppendTo

Defines the default location of the overlays; `self` refers to the host element and `body` targets the document body. Defaults to `self`.

## ZIndex

ZIndexes are managed automatically to make sure layering of overlay components work seamlessly when combining multiple components. Still there may be cases where you'd like to configure the configure default values such as a custom
layout where header section is fixed. In a case like this, dropdown needs to be displayed below the application header but a modal dialog should be displayed above. ExhaustiveUI configuration offers the `zIndex` property to
customize the default values for components categories. Default values are described below and can be customized when setting up ExhaustiveUI.

```typescript
import { ExhaustiveConfig } from '@exhaustive-ui/core/api';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

    constructor(private exhaustiveConfig: ExhaustiveConfig) {}

    ngOnInit() {
        this.exhaustiveConfig.zIndex = {
            modal: 1100,    // dialog, sidebar
            overlay: 1000,  // dropdown, overlaypanel
            menu: 1000,     // overlay menus
            tooltip: 1100   // tooltip
        };
    }
}
```

## Nonce

The `nonce` value to use on dynamically generated style elements in core.

```typescript
provideExhaustive({
    csp: {
        nonce: '...'
    }
})
```

## Filter Mode

Default filter modes to display on DataTable filter menus.

```typescript
import { ExhaustiveConfig } from '@exhaustive-ui/core/api';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

    constructor(private exhaustiveConfig: ExhaustiveConfig) {}

    ngOnInit() {
        exhaustiveConfig.filterMatchModeOptions = {
            text: [FilterMatchMode.STARTS_WITH, FilterMatchMode.CONTAINS, FilterMatchMode.NOT_CONTAINS, FilterMatchMode.ENDS_WITH, FilterMatchMode.EQUALS, FilterMatchMode.NOT_EQUALS],
            numeric: [FilterMatchMode.EQUALS, FilterMatchMode.NOT_EQUALS, FilterMatchMode.LESS_THAN, FilterMatchMode.LESS_THAN_OR_EQUAL_TO, FilterMatchMode.GREATER_THAN, FilterMatchMode.GREATER_THAN_OR_EQUAL_TO],
            date: [FilterMatchMode.DATE_IS, FilterMatchMode.DATE_IS_NOT, FilterMatchMode.DATE_BEFORE, FilterMatchMode.DATE_AFTER]
        };
    }
}
```

## Filter Locale

Filters, typeahead and sorting follow the `locale` of the configuration, then the `LOCALE_ID` of the application, unless a component is given its own `filterLocale`. Texts are compared without case, with the case rules
of the locale: in `tr`, `I` lowers to `ı` and `İ` to `i`. Texts are sorted with `Intl.Collator`: numbers inside texts are compared by value (`item 2` before `item 10`) and letters in the order
of the locale (`é` between `e` and `f` in French, `ä` after `z` in Swedish).

Set `filterIgnoreAccents` to ignore every accent in the text filters and the typeahead of the components, so that typing `e` finds `é`. It is off by default: the text match modes of FilterService then keep ignoring the
accents of the Latin letters only, as they always did, and the typeahead of the lists and menus counts accents.

Numbers are formatted in the same locale, and file sizes with the units of the locale (`1,5 Mo` in French) unless the locale is English or the translation sets `fileSizeTypes`.

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideExhaustive } from '@exhaustive-ui/core/config';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({
            locale: 'fr-FR',
            filterIgnoreAccents: true
        })
    ]
};
```

## Right-to-left

Components follow the direction of the page. For Arabic, Hebrew, Persian or Urdu, set `dir="rtl"` on the `html` element, or on any container to render only a part of the page right-to-left. There is nothing to configure in
ExhaustiveUI: components read the direction from the computed style, so changing `dir` at runtime takes effect at once.

In a right-to-left context:

- layouts mirror: paddings, margins, overlays anchored to the start, the side submenus open on, table gridlines and the like use logical CSS properties;
- directional icons point the other way: submenu and tree chevrons, previous and next buttons, paginator and picklist arrows;
- the horizontal arrow keys swap, as WAI-ARIA asks: ArrowLeft moves to the next tab, menu item, step or day, opens a submenu or expands a tree node, and increases a slider; ArrowRight does the reverse;
- user text placed next to library text, such as the label of a meter, is isolated so that its own direction does not reorder the punctuation around it.

Options that name a physical side keep it: a Drawer or Dock with `position="left"` stays on the left, as do `tooltipPosition`, the Galleria `indicatorsPosition` and the Timeline `align`. Canvases (Map, Diagram,
ImageCropper) do not mirror either, and their arrow keys move a shape in the direction of the arrow.

Custom components can use the same helpers as the library to handle the arrow keys:

Contributors: the component styles use logical properties (`inset-inline-start`, `margin-inline-end`, `padding-inline-start`, `border-inline-end`, `border-start-start-radius`, `text-align: start`...).
`pnpm rtl:check`, run by the CI, fails on a physical declaration (`left`, `margin-right`, `text-align: left`, a four-value `padding` whose left and right differ...) in packages/styles/src and the component
style folders, unless the side is really physical and the line says why with an allow comment. On the docs dev server, add `?dir=rtl` to a page URL to render it right-to-left, and `pnpm rtl:screenshots` captures a set of
pages in that mode.

## Translation

A translation is specified using the translation property during initialization.

```typescript
provideExhaustive({
    translation: {
        accept: 'Aceptar',
        reject: 'Rechazar',
        //translations
    }
})
```

The names of the keyboard keys written in shortcut hints, such as `Ctrl+K` in CommandPalette or InlineAIAssist, are shared by every component in the `keyNames` group: `ctrl`, `alt`, `shift`, `meta`,
`enter`, `escape`, `backspace`, `delete`, `tab`, `space`, `home`, `end`, `pageUp`, `pageDown` and the four arrows. On Apple devices the modifiers are written as the symbols ⌘ ⌃ ⌥ ⇧,
which are not translated.

```typescript
provideExhaustive({
    translation: {
        keyNames: { ctrl: 'Strg', shift: 'Umschalt', space: 'Leertaste', escape: 'Esc' }
    }
})
```

## Runtime

The translations can be changed dynamically at runtime, here is an example with ngx-translate.

```typescript
import { Component, OnInit } from '@angular/core';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

    constructor(private config: Exhaustive, private translateService: TranslateService) {}

    ngOnInit() {
        this.translateService.setDefaultLang('en');
    }

    translate(lang: string) {
        this.translateService.use(lang);
        this.translateService.get('exhaustive').subscribe(res => this.config.setTranslation(res));
    }
}
```

## Repository

Ready to use settings for locales are available as the `@exhaustive-ui/locale` package, maintained in the
[ExhaustiveUI](https://github.com/e-xiste/exhaustive-ui/tree/main/packages/locale) repository. We'd appreciate if you could contribute translations to the repository and share them
with the rest of the community.

```typescript
import { de } from '@exhaustive-ui/locale/js/de.js';

provideExhaustive({
    translation: de
})
```

## Coverage

Every locale of `@exhaustive-ui/locale` translates all the texts of the components: the English source, `en.json`, is generated from the defaults of the code, and a test fails as soon as a locale misses a key, changes a
placeholder or lacks a plural form of its language. The review status tells which translations a native speaker has checked.

Native speakers are welcome to review a language: open a pull request on the
[locale package](https://github.com/e-xiste/exhaustive-ui/tree/main/packages/locale) with your corrections, and you will be credited in the changelog.

## API

### Locale Options

