import type { PluginAPI } from 'tailwindcss/types/config';

const weight = (round: number, sharp: number) => ({ '--p-icon-stroke-round': String(round), '--p-icon-stroke-sharp': String(sharp) });
const light = weight(1.25, 1.25);
const regular = weight(1.75, 1.5);
const bold = weight(2.25, 2);

/**
 * Stroke weight of the p-icon stroke icons, inherited from the font weight: the font-* utilities also set the
 * --p-icon-stroke-round and --p-icon-stroke-sharp variables (thin to light: light, normal and medium: regular, semibold to black: bold).
 */
export default ({ addUtilities }: PluginAPI): void => {
    addUtilities({
        '.font-thin': light,
        '.font-extralight': light,
        '.font-light': light,
        '.font-normal': regular,
        '.font-medium': regular,
        '.font-semibold': bold,
        '.font-bold': bold,
        '.font-extrabold': bold,
        '.font-black': bold
    });
};
