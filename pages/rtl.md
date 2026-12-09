# RTL

Right-to-left support for ExhaustiveUI components.

## Configuration

Components follow the direction of the page. For Arabic, Hebrew, Persian or Urdu, set `dir="rtl"` on the `html` element, or on any container to render only a part of the page right-to-left. There is nothing to configure in
ExhaustiveUI: components read the direction from the computed style, so changing `dir` at runtime takes effect at once. The CSS `direction` property works the same way, but the `dir` attribute is preferred, as it also
tells the browser and assistive technologies how to read the text.

```html
<html lang="ar" dir="rtl">
```

```scss
html {
    direction: rtl;
}
```

## Behavior

In a right-to-left context:

- layouts mirror: paddings, margins, overlays anchored to the start, the side submenus open on, table gridlines and the like use logical CSS properties;
- directional icons point the other way: submenu and tree chevrons, previous and next buttons, paginator and picklist arrows;
- the horizontal arrow keys swap, as WAI-ARIA asks: ArrowLeft moves to the next tab, menu item, step or day, opens a submenu or expands a tree node, and increases a slider; ArrowRight does the reverse. This applies to Tabs, Menubar, MegaMenu, TieredMenu, ContextMenu, PanelMenu, Tree, TreeTable, CascadeSelect, Steps, Dock, the Carousel indicators, InputOtp, Slider, Splitter and the DatePicker grids;
- the submenus of ContextMenu and TieredMenu open toward the inline end, and the dropdowns of Menubar stay in the viewport;
- user text placed next to library text, such as the label of a meter or the path of a folder, is isolated so that its own direction does not reorder the punctuation around it.

The direction is read from the focused element, so overlays appended to the body follow the direction of the component that opened them.

## Physical Sides

Options that name a physical side keep it: a Drawer or Dock with `position="left"` stays on the left, as do `tooltipPosition`, the Galleria `indicatorsPosition`, the Tour placement and the Timeline `align`.
Overlays positioned in page coordinates and centred boxes are not mirrored either.

Canvases (Map, Diagram, ImageCropper) do not mirror, and their arrow keys move a shape in the direction of the arrow.

## Custom Components

Custom components can use the helpers of the library, from `@exhaustive-ui/core/utils`. `isRtl(element)` tells whether an element is laid out right-to-left, and `logicalArrowKey(key, element)` returns the
left-to-right arrow key that has the same meaning: in a right-to-left context, ArrowLeft comes back as ArrowRight, the key that means "next".

```typescript
import { logicalArrowKey } from '@exhaustive-ui/core/utils';

onKeyDown(event: KeyboardEvent) {
    switch (logicalArrowKey(event.code, event.target as Element)) {
        case 'ArrowRight':
            this.next();
            break;
        case 'ArrowLeft':
            this.previous();
            break;
    }
}
```

In your own styles, prefer the logical properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`) to `left` and `right`.

## For Contributors

The component styles use logical properties (`inset-inline-start`, `margin-inline-end`, `padding-inline-start`, `border-inline-end`, `border-start-start-radius`, `text-align: start`...).
`pnpm rtl:check`, run by the CI, fails on a physical declaration (`left`, `margin-right`, `text-align: left`, a four-value `padding` whose left and right differ...) in `packages/styles/src` and the
component style folders, unless the side is really physical and the line says why with an allow comment. It also fails on logical properties inside `:dir(rtl)` rules, which would flip twice.

```scss
.p-dock-left {
    left: 0; /* rtl-physical: position="left" is a physical side */
}
```

On the docs dev server, add `?dir=rtl` to the address of a page to render it right-to-left, and `pnpm rtl:screenshots` captures a set of pages in that mode. `packages/core/src/utils/rtl.test.ts` renders the components
in `dir="rtl"` and checks the swapped keys, the mirrored positions, the flipped icons and the isolation.

