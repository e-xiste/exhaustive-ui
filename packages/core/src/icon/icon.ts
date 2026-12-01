import { booleanAttribute, ChangeDetectionStrategy, Component, computed, Directive, inject, InjectionToken, input, Provider, ViewEncapsulation } from '@angular/core';
import type { IconData, IconRegistry, IconWeight } from '@exhaustive-ui/core/types/icon';

declare const ngDevMode: boolean | undefined;

/**
 * Icons registered by provideIcons, by name, for the `name` input of p-icon.
 * @group Constants
 */
export const ICON_REGISTRY = new InjectionToken<IconRegistry>('ICON_REGISTRY');

const ICON_SETS = new InjectionToken<IconRegistry[]>('ICON_SETS');

/**
 * Registers icons for the `name` input of p-icon: `provideIcons({ check, times })` then `<p-icon name="check" />`.
 * Each icon is registered under its key and its kebab case name (`arrowDownLeft` and `arrow-down-left`). An array of icons registers the kebab case names only.
 * Only the registered icons are bundled. Works in the application providers, in route providers and in component providers, where it adds to the icons of the parent injectors.
 * @param sets Icons by name, or arrays of icons.
 * @group Functions
 */
export function provideIcons(...sets: (Readonly<Record<string, IconData>> | readonly IconData[])[]): Provider[] {
    const icons: Record<string, IconData> = {};
    for (const set of sets) {
        for (const [key, icon] of Object.entries(set)) {
            if (!Array.isArray(set)) icons[key] = icon;
            icons[icon.n] = icon;
        }
    }
    return [
        { provide: ICON_SETS, multi: true, useValue: icons },
        { provide: ICON_REGISTRY, useFactory: () => Object.assign({}, inject(ICON_REGISTRY, { skipSelf: true, optional: true }), ...inject(ICON_SETS)) }
    ];
}

/**
 * Whether an icon input holds an icon of `@exhaustive-ui/icons` (an IconData) rather than a CSS class.
 * @param value Value of an icon input, such as `check` or `'pi pi-check'`.
 * @group Functions
 */
export function isIconData(value: unknown): value is IconData {
    return !!value && typeof (value as IconData).d == 'string';
}

/**
 * The IconData of an icon input, undefined for a CSS class: `@if (iconData(icon()); as i) { <svg pIcon [icon]="i" /> }`.
 * @param value Value of an icon input.
 * @group Functions
 */
export const iconData = (value: unknown): IconData | undefined => (isIconData(value) ? value : undefined);

/**
 * The CSS class of an icon input, undefined for an IconData.
 * @param value Value of an icon input.
 * @group Functions
 */
export const iconClass = (value: unknown): string | undefined => (typeof value == 'string' ? value : undefined);

/**
 * Stroke widths of the weights, by style: round, then sharp.
 */
const WIDTHS: Record<'r' | 's', Record<IconWeight, number>> = {
    r: { light: 1.25, regular: 1.75, bold: 2.25 },
    s: { light: 1.25, regular: 1.5, bold: 2 }
};

/**
 * Zero-specificity rules, shared by both forms and added once to the document (inlined in the head with SSR).
 * The stroke width follows `--p-icon-stroke-round` / `--p-icon-stroke-sharp`, inherited from the text (the Tailwind plugin sets them on the font-* utilities).
 */
const STYLE = `:where(svg[data-pi]){width:1em;height:1em;vertical-align:-.125em;flex-shrink:0}
:where(p-icon){display:inline-block;width:1em;height:1em;vertical-align:-.125em;flex-shrink:0}
:where(p-icon>svg){display:block;width:100%;height:100%}
:where([data-pi=r]){stroke-width:var(--p-icon-stroke-round,1.75)}
:where([data-pi=s]){stroke-width:var(--p-icon-stroke-sharp,1.5)}
@media (prefers-reduced-motion:no-preference){:where([data-pi][data-spin]){animation:p-icon-rotate 1s linear infinite}}
@keyframes p-icon-rotate{to{transform:rotate(1turn)}}`;

/**
 * Inputs and attribute values shared by p-icon and svg[pIcon].
 */
@Directive()
export abstract class IconBase {
    /**
     * Icon to draw, such as `check` or `checkSolid` from `@exhaustive-ui/icons/round`. Takes precedence over name.
     * @group Props
     */
    readonly icon = input<IconData | null | undefined>();
    /**
     * Name of an icon registered with provideIcons, such as `check` or `arrow-down-left`.
     * @group Props
     */
    readonly name = input<string | null | undefined>();
    /**
     * Stroke weight. By default the weight follows the text through the `--p-icon-stroke-round` and `--p-icon-stroke-sharp` CSS variables, which the Tailwind plugin sets with font-thin to font-black. Ignored by solid icons, including the solid of a linear icon such as `checkSolid`, always drawn at the Bold width.
     * @group Props
     */
    readonly weight = input<IconWeight | null | undefined>();
    /**
     * Accessible name. Without it the icon is decorative and hidden from assistive technologies.
     * @group Props
     */
    readonly label = input<string | null | undefined>();
    /**
     * Rotates the icon continuously, for a loading indicator. Stays still when the user prefers reduced motion.
     * @group Props
     */
    readonly spin = input<boolean, unknown>(false, { transform: booleanAttribute });

    private readonly registry = inject(ICON_REGISTRY, { optional: true });

    /**
     * The icon drawn: the icon input, or the registered icon of the name.
     */
    readonly data = computed<IconData | undefined>(() => {
        const icon = this.icon();
        if (icon) return icon;
        const name = this.name();
        if (!name) return undefined;
        const found = this.registry?.[name];
        if (!found && (typeof ngDevMode === 'undefined' || ngDevMode)) console.warn(`p-icon: no icon registered as "${name}", add it with provideIcons().`);
        return found;
    });

    protected readonly styleCode = computed(() => this.data()?.s);

    /**
     * `r` or `s` while the stroke width follows the CSS variables, empty otherwise. Also the hook of the size rules.
     */
    protected readonly mark = computed(() => (this.weight() || this.data()?.b ? '' : (this.styleCode() ?? '')));

    protected readonly strokeWidth = computed(() => {
        const data = this.data();
        const s = data?.s;
        return s ? WIDTHS[s][data.b ? 'bold' : this.weight() || 'regular'] : null;
    });
}

/**
 * Draws an icon as inline SVG, at the size and color of the text.
 * Use it on an svg element, `<svg pIcon [icon]="check"></svg>`, to render a single svg element with one path.
 * @group Components
 */
@Component({
    selector: 'svg[pIcon]',
    standalone: true,
    template: `@if (data(); as i) {
        <svg:path [attr.d]="i.d" />
    }`,
    styles: [STYLE],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        viewBox: '0 0 24 24',
        width: '1em',
        height: '1em',
        focusable: 'false',
        '[attr.data-pi]': 'mark()',
        '[attr.data-spin]': 'spin() ? "" : null',
        '[attr.fill]': 'styleCode() ? "none" : "currentColor"',
        '[attr.stroke]': 'styleCode() ? "currentColor" : null',
        '[attr.stroke-width]': 'strokeWidth()',
        '[attr.stroke-linecap]': 'styleCode() === "r" ? "round" : styleCode() === "s" ? "square" : null',
        '[attr.stroke-linejoin]': 'styleCode() === "r" ? "round" : null',
        '[attr.role]': 'label() ? "img" : null',
        '[attr.aria-label]': 'label() || null',
        '[attr.aria-hidden]': 'label() ? null : "true"'
    }
})
export class SvgIcon extends IconBase {}

/**
 * Icon draws an icon of `@exhaustive-ui/icons` as inline SVG: no font, no extra request, at the size and color of the text, with a stroke weight that can follow the font weight.
 * `<p-icon [icon]="check" />` renders an svg inside the p-icon element; `<svg pIcon [icon]="check"></svg>` renders the svg element alone.
 * @group Components
 */
@Component({
    selector: 'p-icon',
    standalone: true,
    template: `<svg
        viewBox="0 0 24 24"
        width="1em"
        height="1em"
        focusable="false"
        [attr.data-pi]="mark()"
        [attr.data-spin]="spin() ? '' : null"
        [attr.fill]="styleCode() ? 'none' : 'currentColor'"
        [attr.stroke]="styleCode() ? 'currentColor' : null"
        [attr.stroke-width]="strokeWidth()"
        [attr.stroke-linecap]="styleCode() === 'r' ? 'round' : styleCode() === 's' ? 'square' : null"
        [attr.stroke-linejoin]="styleCode() === 'r' ? 'round' : null"
        [attr.role]="label() ? 'img' : null"
        [attr.aria-label]="label() || null"
        [attr.aria-hidden]="label() ? null : 'true'"
    >
        @if (data(); as i) {
            <path [attr.d]="i.d" />
        }
    </svg>`,
    styles: [STYLE],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class Icon extends IconBase {}
