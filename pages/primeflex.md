# PrimeFlex

Moving from PrimeFlex to Tailwind CSS.

## Compatibility

If you are staying on PrimeFlex for now, ExhaustiveUI pairs with PrimeFlex 4, the same combination that works with PrimeNG v18 and newer, since the styling architecture is unchanged: its color and surface classes read the
`--p-*` design tokens of the theme. PrimeFlex 3 reads the variables of the older PrimeNG themes, which no longer exist, so its color and surface classes lose their values here.

Neither version is tested against ExhaustiveUI releases, so treat this as "should work", not as a supported configuration. The migration below is the path we actually maintain.

## Migration

PrimeFlex class names map closely onto Tailwind's, so most of the work is mechanical. The `migrate-from-primeflex` schematic of `@exhaustive-ui/core` does it for you. Commit your work first, so its changes can be
reviewed on their own, then run it at the root of the workspace.

```bash
ng generate @exhaustive-ui/core:migrate-from-primeflex
```

### What it converts

The schematic knows about 3,500 PrimeFlex classes, including their responsive and state prefixes such as `md:col-6` or `hover:shadow-2`. A class can expand to several Tailwind classes, for example `grid` becomes
`grid grid-cols-12 gap-4`, and the color and surface classes are mapped onto the theme tokens of `@exhaustive-ui/tailwindcss`. Only the places that hold classes are rewritten:

- the `class` and `ngClass` attributes of external templates (`.html`) and of inline templates (the `template` of a component),
- the string literals of `[class]` and `[ngClass]` bindings, whether they are a plain string, the keys of an object or the items of an array.

Other strings of your TypeScript code are left alone, so a value such as `'grid'` in a data model is never changed. Tailwind classes, your own classes and Angular interpolations pass through untouched.

### Tailwind v3 or v4

Tailwind v4 moved the shadow and border radius scales one step down: v3 `shadow-sm` is v4 `shadow-xs`, and v3 `rounded` is v4 `rounded-sm`. The schematic reads the version of the `tailwindcss`
dependency in the package.json files of the workspace and produces the names of that version, or of Tailwind v4 when it is not installed yet. Two options change the defaults:

- `--tailwindVersion=3` or `--tailwindVersion=4` forces the version, for example when the dependency is not a plain version range, such as a pnpm `catalog:` entry, which the schematic reads as v4.
- `--path=src/app` limits the conversion to the files under a folder, to migrate a large workspace one part at a time.

```bash
ng generate @exhaustive-ui/core:migrate-from-primeflex --path=src/app --tailwindVersion=3
```

### Classes to convert by hand

A few PrimeFlex classes have no Tailwind counterpart, because their CSS also styles the labels or columns they contain. The schematic leaves them in place, so the page keeps its layout while PrimeFlex is still installed, and lists
each one at the end of its output with the file, the line and a suggested replacement:

Two classes are dropped rather than converted: `grid-nogutter`, since the converted grid sets its gap explicitly, and `reset`, whose `all: unset` rule has no utility in Tailwind. If an element relied on `reset`,
give it `[all:unset]`. A string the schematic cannot see, such as a class list built in a component property or with string concatenation, is not converted either: search your code for PrimeFlex names once the schematic is done.

### Removing PrimeFlex

The schematic does not touch your dependencies or styles. It ends by listing every remaining reference to `primeflex`, usually the dependency in package.json and the stylesheet import in `styles.css` or `angular.json`.
Once Tailwind is set up and the classes above are converted, remove both.

```bash
npm uninstall primeflex
```

The class dictionary is ported from the `pf2tw` command of PrimeTek's [primeclt](https://www.npmjs.com/package/primeclt), published under the MIT license. `primeclt` has
not been updated since May 2024 and produces Tailwind v3 classes only, and it rewrites every quoted string of a file; the schematic adds the Tailwind v4 names, the narrower scope and the report.

## Overview

[PrimeFlex](https://primeflex.org) was PrimeTek's lightweight CSS utility library, designed to accompany PrimeNG. PrimeTek no longer develops it, on the grounds that most
applications already bring their own utility layer — Tailwind, Bootstrap or something in-house — and a second one only overlaps with it. Its latest release, 4.0.0 from February 2025, moved its color and surface classes onto the design
tokens of PrimeNG v18 and newer, and nothing has followed it.

ExhaustiveUI does not maintain PrimeFlex either, and for the same reason. Nothing in this library depends on it, and no component requires it. If your application already uses PrimeFlex it will keep working, but it will not receive
updates from us, and we suggest moving to Tailwind CSS.

## Tailwindcss

Tailwind CSS is the replacement we suggest. This documentation site is itself built with it, and we publish `@exhaustive-ui/tailwindcss` for first-class integration — a plugin that teaches Tailwind about the theme's design
tokens and puts the component styles in a cascade layer you can override cleanly.

See the [Tailwind CSS guide](https://exhaustive-ui.com/tailwind) for setup with either Tailwind v3 or v4, and the next section for converting existing PrimeFlex classes with the `migrate-from-primeflex` schematic.

