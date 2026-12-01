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
