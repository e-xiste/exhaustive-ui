/**
 * Data of one icon, as consumed by the `p-icon` component of `@exhaustive-ui/core/icon`.
 *
 * - `n`: name in kebab case (`check`, `check-solid`)
 * - `d`: path data, drawn on a 24×24 grid
 * - `s`: `'r'` (round) or `'s'` (sharp) for a stroke icon, rendered with `stroke="currentColor"` at the weight of the text;
 *   absent for a solid icon, rendered with `fill="currentColor"`
 * - `b`: `1` for the solid variant of a linear icon (check, arrows...): the stroke drawn at the Bold width of its style, whatever the weight of the text
 */
export interface IconData {
    readonly n: string;
    readonly d: string;
    readonly s?: 'r' | 's';
    readonly b?: 1;
}

/**
 * Creates the frozen data of one icon. Kept short on purpose: it is the only code an app bundles with its icons.
 * @internal
 */
export const icon = (n: string, d: string, s?: 'r' | 's', b?: 1): IconData => Object.freeze(b ? { n, d, s, b } : s ? { n, d, s } : { n, d });
