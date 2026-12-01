# @exhaustive-ui/icons

SVG icons for [ExhaustiveUI](https://exhaustive-ui.com/exhaustive-icons): 278 icons in two styles, **Round** and **Sharp**, each with Light, Regular, Bold and Solid variants, drawn inline by the `p-icon` component of `@exhaustive-ui/core/icon`.

- No font, no CSS file, no extra request: an app bundles only the icons it imports (about 45 bytes gzip each).
- No layout shift: the svg has its size as attributes.
- Size and color follow the text; with the `@exhaustive-ui/tailwindcss` plugin, the stroke weight follows `font-light` / `font-semibold`...

```bash
npm install @exhaustive-ui/icons
```

```ts
import { Icon } from '@exhaustive-ui/core/icon';
import { check, starSolid } from '@exhaustive-ui/icons/round';

@Component({
    imports: [Icon],
    template: `<p-icon [icon]="check" weight="bold" /> <p-icon [icon]="starSolid" />`
})
export class Example {
    check = check;
    starSolid = starSolid;
}
```

## Entry points

| Path | Exports |
| --- | --- |
| `@exhaustive-ui/icons/round` | two constants per icon: `check` (stroke) and `checkSolid` (fill; for a linear icon such as `check`, the same path drawn at the Bold width) |
| `@exhaustive-ui/icons/sharp` | the same names in the Sharp style |
| `@exhaustive-ui/icons/names` | `ICON_NAMES` and the `IconName` type, for tooling; never needed by an app |

An icon is a frozen `{ n, d, s, b }` object: `n` its kebab case name, `d` the path data on a 24×24 grid, `s` `'r'` or `'s'` for a stroke icon (absent for a filled one), `b` `1` for the solid of a linear icon, drawn at the Bold width. A linear icon and its solid share one path string in the bundle.

## Adding icons

The sources in `src/` are generated from `data/round.json` and `data/sharp.json` (`{ "<kebab-name>": { "stroke": "<d>", "solid": "<d>" | null } }`):

```bash
node scripts/import.mjs <group folder | folder of groups | icons.json ...>   # merge drawn icons, then regenerate
node scripts/generate.mjs                                                    # regenerate after editing data/*.json
pnpm test                                                                    # budgets, generated sources in sync, tree-shaking
```

A stroke path must stay under 700 bytes. `solid: null` marks a linear icon: its `Solid` constant reuses the stroke path, drawn at the Bold width. `data/aliases.json` maps the OpenNG Icons font names that changed.

## License

MIT
