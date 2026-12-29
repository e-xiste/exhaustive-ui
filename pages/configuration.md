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

See [Numbers, sorting and search](https://exhaustive-ui.com/guides/i18n) in the Internationalization guide for the details.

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

## Translation

The `translation` property sets the texts of the components, merged into the English defaults, and `locale` the locale of numbers, dates, plurals and sorting. The `@exhaustive-ui/locale` package has the translations
of 62 languages.

```typescript
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { fr } from '@exhaustive-ui/locale/js/fr.js';

provideExhaustive({
    translation: fr,
    locale: 'fr-FR'
})
```

The [Internationalization guide](https://exhaustive-ui.com/guides/i18n) covers the rest: changing the language at runtime, the texts of each component, plurals, dates and time zones, numbers and sorting, right-to-left languages and the
review status of each language.

## API

### Locale Options

## Toplayer

The `topLayer` option shows the overlays of the application, such as the panel of a Select, in the browser top layer with the native
[Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API). An overlay then stays next to its target in the DOM, is never clipped by an `overflow` or
`transform` ancestor and shows above every element of the page, such as a Dialog, a sticky header or a component of another library, whatever its z-index. Staying in place also keeps it usable inside a modal
`dialog` element, which makes everything outside of it inert. `appendTo`, `autoZIndex` and `baseZIndex` are not used then; they are kept for browsers without the Popover API, which keep the legacy behaviour, so
leaving them set is safe.

The option applies to the whole application, not to one component, so that all the layered components stack the same way. The overlays keep their own outside click, escape key and focus handling, their events and their enter and leave
motion, and they are still placed next to their target. Elements stacked with a z-index, such as a Tooltip, a Toast or a sticky header, are displayed below an overlay in the top layer: when the page scrolls, the overlay follows its
target and can cover a sticky header the target has gone under. Server-side rendering outputs the same markup as the browser.

Dialog, ConfirmDialog, DynamicDialog and Drawer are shown in the top layer too, with their mask, in a native `dialog` element opened in place: with `showModal()` when they are modal, which makes the rest of the page inert,
or as a popover otherwise. They stack in the order they open, above the page and each other, and an overlay opened from one of them shows above it. Their escape key, which still closes only the topmost one, mask, focus handling,
events and motion are unchanged; without `focusOnShow`, a modal one takes the focus itself, as the element focused before it is now inert. The page behind a modal one is inert, so a floating element of another library appended to
the body cannot be used while it is open. On the server they render as without the option.

Popover, ConfirmPopup, Tooltip, Toast, the Image preview, the Galleria full screen and Tour are not in the top layer yet: they keep their z-index, so they show below a Dialog or a Drawer in the top layer, and one opened from a modal
Dialog or Drawer is hidden behind it and cannot be used. Keep them out of the modal ones, or leave the option off, until they move to the top layer.

The option is experimental: the Popover API is Baseline only since January 2025, so it may still change or be removed in a minor release. It will become stable once it has had some use.

```typescript
import { provideExhaustive } from '@exhaustive-ui/core/config';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({
            topLayer: true
        })
    ]
};
```

