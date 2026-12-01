/**
 * Data of one icon of `@exhaustive-ui/icons`, such as `check` from `@exhaustive-ui/icons/round`. Any object of this shape works, so an app can also draw its own icons.
 * @group Interface
 */
export interface IconData {
    /**
     * Name of the icon in kebab case, such as `check` or `check-solid`. Used by provideIcons to register the icon.
     */
    readonly n: string;
    /**
     * Path data, drawn on a 24×24 grid.
     */
    readonly d: string;
    /**
     * Style of a stroke icon: `r` (round caps and joins) or `s` (sharp: square caps, miter joins). Absent for a solid icon, which is filled.
     */
    readonly s?: 'r' | 's';
    /**
     * `1` for the solid variant of a linear icon, such as `checkSolid`: the stroke drawn at the Bold width of its style, whatever the weight input and the weight of the text.
     */
    readonly b?: 1;
}

/**
 * Stroke weight of an icon.
 * @group Types
 */
export type IconWeight = 'light' | 'regular' | 'bold';

/**
 * Icons registered by provideIcons, by name.
 * @group Types
 */
export type IconRegistry = Readonly<Record<string, IconData>>;

/**
 * Icon of a component input or option, such as the icon of a button or of a menu item: a CSS class (`pi pi-check`), or an icon of `@exhaustive-ui/icons` (`check` from `@exhaustive-ui/icons/round`), drawn inline as an svg.
 * @group Types
 */
export type IconValue = string | IconData;
