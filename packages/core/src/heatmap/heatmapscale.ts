import type { HeatmapLegendItem, HeatmapLevelColor, HeatmapScale, HeatmapScaleType, HeatmapTone } from '@exhaustive-ui/core/types/heatmap';

/**
 * Color scale, legend and grid navigation shared by Heatmap and CalendarHeatmap.
 * The colors themselves come from the design tokens: a level only carries its position on the scale.
 */

/** Intensities from which a level has the medium and the high tone, that pick the text color of its value. */
export const HEATMAP_MEDIUM_INTENSITY = 0.45;

export const HEATMAP_HIGH_INTENSITY = 0.75;

export function heatmapTone(intensity: number): HeatmapTone {
    return intensity >= HEATMAP_HIGH_INTENSITY ? 'high' : intensity >= HEATMAP_MEDIUM_INTENSITY ? 'medium' : 'low';
}

export interface HeatmapScaleOptions {
    type?: HeatmapScaleType;
    steps?: number;
    min?: number;
    max?: number;
    center?: number;
    /** Whether the scale of a sequential map starts at 0 when every value is positive. */
    includeZero?: boolean;
}

export const optionalNumber = (value: unknown): number | undefined => {
    if (value == null || value === '') return undefined;
    const number = Number(value);

    return Number.isFinite(number) ? number : undefined;
};

export function fillText(text: string, values: Record<string, string | number>): string {
    return text.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}

/** Number of levels: the custom colors, the `steps` input or the default, 5 for a sequential scale and 7 for a diverging one. */
export function heatmapSteps(type: HeatmapScaleType, steps: number | undefined, colors: ReadonlyArray<string> | null | undefined): number {
    if (colors?.length) return colors.length;
    const value = Math.round(Number(steps));

    if (Number.isFinite(value) && value >= 1) return Math.min(value, 20);

    return type === 'diverging' ? 7 : 5;
}

/** Builds the scale from the values: their extent, or `min` and `max`; a diverging scale is symmetric around its center. */
export function createHeatmapScale(values: ReadonlyArray<number>, options: HeatmapScaleOptions = {}): HeatmapScale {
    const type = options.type === 'diverging' ? 'diverging' : 'sequential';
    const steps = heatmapSteps(type, options.steps, null);
    let lo = Infinity;
    let hi = -Infinity;

    for (const value of values) {
        if (value < lo) lo = value;
        if (value > hi) hi = value;
    }

    if (lo === Infinity) {
        lo = 0;
        hi = 0;
    }

    if (type === 'diverging') {
        const center = options.center ?? 0;
        const extent = Math.max(Math.abs((options.min ?? lo) - center), Math.abs((options.max ?? hi) - center));

        return { type, steps, center, min: options.min ?? center - extent, max: options.max ?? center + extent };
    }

    if (options.includeZero && lo > 0) lo = 0;
    let min = options.min ?? lo;
    let max = options.max ?? hi;

    if (min > max) [min, max] = [max, min];

    return { type, steps, center: (min + max) / 2, min, max };
}

/** Position of a value on a diverging scale, from 0 to 1, the center at 0.5 even when the scale is not symmetric. */
function divergingPosition(value: number, { min, max, center }: HeatmapScale): number {
    if (value < center) return center > min ? Math.max(0, 0.5 * ((value - min) / (center - min))) : 0;
    if (value > center) return max > center ? Math.min(1, 0.5 + 0.5 * ((value - center) / (max - center))) : 1;

    return 0.5;
}

/** Value at a position of a diverging scale. */
function divergingValue(position: number, { min, max, center }: HeatmapScale): number {
    return position <= 0.5 ? min + (center - min) * (position / 0.5) : center + (max - center) * ((position - 0.5) / 0.5);
}

/** Level of a value, from 0 to `steps - 1`; -1 for an empty value. */
export function heatmapLevel(value: number | null | undefined, scale: HeatmapScale): number {
    if (value == null || !Number.isFinite(value)) return -1;
    const { min, max, steps, type } = scale;

    if (type === 'diverging') {
        const position = divergingPosition(value, scale);

        return Math.max(0, Math.min(steps - 1, Math.round(position * (steps - 1))));
    }

    if (max <= min) return value > max ? steps - 1 : 0;
    const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));

    return Math.min(steps - 1, Math.floor(ratio * steps));
}

/** Position, side and intensity of a level, read by the styles to mix the colors of the design tokens. */
export function heatmapLevelColor(level: number, scale: HeatmapScale, colors?: ReadonlyArray<string> | null): HeatmapLevelColor {
    if (level < 0) return { level: -1, position: 0, side: null, intensity: 0, tone: 'low' };
    const steps = scale.steps;
    const position = steps > 1 ? level / (steps - 1) : 1;
    let side: HeatmapLevelColor['side'] = null;
    let intensity = position;

    if (scale.type === 'diverging') {
        side = Math.abs(position - 0.5) < 1e-9 ? 'middle' : position < 0.5 ? 'negative' : 'positive';
        intensity = Math.abs(position - 0.5) * 2;
    }

    intensity = Math.round(intensity * 1000) / 1000;

    const color = colors?.length ? colors[Math.min(level, colors.length - 1)] : undefined;

    return { level, position, side, intensity, tone: heatmapTone(intensity), color, textColor: color ? heatmapTextColor(color) : undefined };
}

/** Relative luminance of a hex or rgb CSS color, or null for another syntax. */
export function heatmapLuminance(color: string): number | null {
    const value = color.trim().toLowerCase();
    let channels: number[] | null = null;
    const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(value);

    if (hex) {
        const digits = hex[1].length <= 4 ? hex[1].split('').map((digit) => digit + digit) : hex[1].match(/../g)!;

        channels = digits.slice(0, 3).map((pair) => parseInt(pair, 16));
    } else {
        const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(value);

        if (rgb) channels = rgb.slice(1, 4).map(Number);
    }

    if (!channels || channels.some((channel) => !Number.isFinite(channel))) return null;
    const [r, g, b] = channels.map((channel) => {
        const c = Math.min(255, channel) / 255;

        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white, whichever contrasts most with a custom color; undefined when the color cannot be read. */
export function heatmapTextColor(color: string): string | undefined {
    const luminance = heatmapLuminance(color);

    if (luminance === null) return undefined;

    return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? '#000000' : '#ffffff';
}

/** Bounds of the values of a level. */
export function heatmapLevelRange(level: number, scale: HeatmapScale): { from: number; to: number } {
    const { min, max, steps, type } = scale;

    if (type === 'diverging') {
        if (steps === 1) return { from: min, to: max };
        const from = Math.max(0, (level - 0.5) / (steps - 1));
        const to = Math.min(1, (level + 0.5) / (steps - 1));

        return { from: divergingValue(from, scale), to: divergingValue(to, scale) };
    }

    const size = (max - min) / steps;

    return { from: min + level * size, to: level === steps - 1 ? max : min + (level + 1) * size };
}

/** The swatches of the legend, from the lowest level to the highest. */
export function heatmapLegend(scale: HeatmapScale, colors?: ReadonlyArray<string> | null): HeatmapLegendItem[] {
    return Array.from({ length: scale.steps }, (_, level) => ({ ...heatmapLevelColor(level, scale, colors), ...heatmapLevelRange(level, scale) }));
}

/** Formats numbers with the locale, up to two decimals, falling back to English for an unknown locale. */
export function heatmapNumberFormat(locale: string): Intl.NumberFormat {
    try {
        return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    } catch {
        return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
    }
}

/******************** Grid navigation ********************/

export interface HeatmapGridPosition {
    row: number;
    col: number;
}

/**
 * Target of a navigation key in a grid of `rows` by `cols` where `has` tells which cells exist, following the APG grid pattern:
 * arrows move by one cell and stop at the edges, Home and End go to the ends of the row, Ctrl+Home and Ctrl+End to the first and the last cell.
 * Right and left are swapped in a right to left page. Returns null for another key.
 */
export function heatmapGridMove(
    event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey'>,
    current: HeatmapGridPosition,
    rows: number,
    cols: number,
    has: (row: number, col: number) => boolean,
    rtl = false,
    order: 'row' | 'column' = 'row'
): HeatmapGridPosition | null {
    const { row, col } = current;
    const step = (dRow: number, dCol: number): HeatmapGridPosition => {
        for (let r = row + dRow, c = col + dCol; r >= 0 && r < rows && c >= 0 && c < cols; r += dRow, c += dCol) if (has(r, c)) return { row: r, col: c };

        return current;
    };
    const scan = (forward: boolean): HeatmapGridPosition => {
        const total = rows * cols;

        for (let i = 0; i < total; i++) {
            const index = forward ? i : total - 1 - i;
            const r = order === 'row' ? Math.floor(index / cols) : index % rows;
            const c = order === 'row' ? index % cols : Math.floor(index / rows);

            if (has(r, c)) return { row: r, col: c };
        }

        return current;
    };
    const rowEnd = (forward: boolean): HeatmapGridPosition => {
        for (let i = 0; i < cols; i++) {
            const c = forward ? cols - 1 - i : i;

            if (has(row, c)) return { row, col: c };
        }

        return current;
    };
    const ctrl = event.ctrlKey || event.metaKey;

    switch (event.key) {
        case 'ArrowRight':
            return step(0, rtl ? -1 : 1);
        case 'ArrowLeft':
            return step(0, rtl ? 1 : -1);
        case 'ArrowDown':
            return step(1, 0);
        case 'ArrowUp':
            return step(-1, 0);
        case 'Home':
            return ctrl ? scan(true) : rowEnd(false);
        case 'End':
            return ctrl ? scan(false) : rowEnd(true);
        default:
            return null;
    }
}

/** Estimated width of a text in pixels at a font size, enough to lay out axis labels without measuring them. */
export function heatmapTextWidth(text: string, fontSize: number): number {
    return Math.ceil(String(text ?? '').length * fontSize * 0.6);
}
