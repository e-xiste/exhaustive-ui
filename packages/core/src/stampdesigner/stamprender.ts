import type { StampConfig, StampExportOptions, StampExportType, StampInk, StampTemplate } from '@exhaustive-ui/core/types/stampdesigner';

/**
 * Colors of the ink presets.
 * @group Constants
 */
export const STAMP_INKS: Record<StampInk, string> = {
    blue: '#1f3f9a',
    red: '#bf1f2f',
    black: '#232323',
    green: '#16704a',
    violet: '#5a2d8f'
};

/**
 * Fonts of a stamp: system fonts only, nothing is downloaded. `width` is the width of the font compared to Arial, used to fit the texts.
 * @group Constants
 */
export const STAMP_FONTS: Record<string, { label: string; family: string; width: number; mono?: boolean }> = {
    sans: { label: 'Sans serif', family: "Arial, Helvetica, 'Liberation Sans', sans-serif", width: 1 },
    serif: { label: 'Serif', family: "'Times New Roman', Times, 'Liberation Serif', serif", width: 0.93 },
    mono: { label: 'Typewriter', family: "'Courier New', Courier, 'Liberation Mono', monospace", width: 1, mono: true },
    rounded: { label: 'Wide', family: "Verdana, 'DejaVu Sans', Geneva, sans-serif", width: 1.17 },
    condensed: { label: 'Condensed', family: "'Arial Narrow', 'Liberation Sans Narrow', 'Roboto Condensed', 'Helvetica Neue', sans-serif", width: 0.82 },
    slab: { label: 'Slab', family: "Rockwell, 'Roboto Slab', 'DejaVu Serif', Georgia, serif", width: 1.05 }
};

/**
 * Default description of a stamp.
 * @group Constants
 */
export const STAMP_DEFAULT_CONFIG: Required<StampConfig> = {
    shape: 'round',
    topText: '',
    bottomText: '',
    lines: [],
    emphasizeFirstLine: true,
    date: null,
    dateLabel: '{date}',
    dateFormat: 'dd/MM/yyyy',
    dateLocale: 'en',
    separator: 'star',
    color: 'blue',
    borderStyle: 'double',
    borderWidth: 3,
    cornerRadius: 10,
    innerBorder: true,
    fontFamily: 'sans',
    fontWeight: 'bold',
    textScale: 1,
    topFontSize: null,
    centerFontSize: null,
    bottomFontSize: null,
    rotation: 0,
    opacity: 0.9,
    texture: false,
    textureIntensity: 0.5,
    textureSeed: 7
};

/**
 * Ready-made stamps with neutral example data.
 * @group Constants
 */
export const STAMP_TEMPLATES: StampTemplate[] = [
    {
        id: 'company',
        label: 'Company',
        config: {
            shape: 'rectangle',
            topText: 'ACME SAS',
            lines: ['1 Example Street', '75000 Paris', 'Reg. No. 000 000 000', 'Tel. +33 1 00 00 00 00'],
            bottomText: '',
            emphasizeFirstLine: false,
            separator: 'none',
            color: 'blue',
            borderStyle: 'double',
            cornerRadius: 8,
            date: null
        }
    },
    {
        id: 'paid',
        label: 'Paid',
        dated: true,
        config: { shape: 'round', topText: 'ACME SAS', bottomText: 'ACCOUNTS', lines: ['PAID'], dateLabel: 'on {date}', separator: 'star', color: 'red', borderStyle: 'double', rotation: -6 }
    },
    {
        id: 'received',
        label: 'Received',
        dated: true,
        config: { shape: 'oval', topText: 'RECEIVED', bottomText: 'ACME SAS', lines: [], separator: 'dot', color: 'blue', borderStyle: 'single', rotation: 4 }
    },
    {
        id: 'approved',
        label: 'Approved',
        config: { shape: 'round', topText: 'ACME SAS', bottomText: 'QUALITY CONTROL', lines: ['APPROVED'], separator: 'star', color: 'green', borderStyle: 'double', rotation: 0, date: null }
    },
    {
        id: 'confidential',
        label: 'Confidential',
        config: { shape: 'rectangle', topText: '', bottomText: '', lines: ['CONFIDENTIAL'], separator: 'none', color: 'red', borderStyle: 'double', cornerRadius: 4, rotation: -8, texture: true, date: null }
    }
];

/******************** Text measure ********************/

// widths of the printable ASCII characters in Helvetica / Arial, per 1000 units of the em
const ASCII = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const ASCII_WIDTHS = [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667,
    778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584
];
const WIDTHS = new Map<string, number>(Array.from(ASCII).map((char, index) => [char, ASCII_WIDTHS[index]]));

const RTL_CHARS = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const WIDE_CHARS = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/;
const MARKS = /[̀-ͯؐ-ًؚ-ٰٟۖ-ۭ֑-ׇ]/;

function charWidth(char: string): number {
    const known = WIDTHS.get(char);
    if (known !== undefined) return known;
    if (MARKS.test(char)) return 0;
    const base = char.normalize('NFD').charAt(0);
    const fromBase = WIDTHS.get(base);
    if (fromBase !== undefined) return fromBase;
    if (WIDE_CHARS.test(char)) return 1000;
    if (RTL_CHARS.test(char)) return 520;
    return 600;
}

/**
 * Estimated width of a text, the same on the server and in every browser: the widths of Arial, scaled for the font of the stamp.
 * @param {string} text - The text.
 * @param {number} fontSize - Font size.
 * @param {string} font - A key of STAMP_FONTS or a CSS font family.
 * @param {string} weight - 'bold' or 'normal'.
 * @group Function
 */
export function stampTextWidth(text: string, fontSize: number, font: string = 'sans', weight: 'normal' | 'bold' = 'bold'): number {
    const info = STAMP_FONTS[font];
    const mono = info?.mono ?? /mono|courier/i.test(font);
    let units = 0;
    for (const char of text) {
        units += mono ? (MARKS.test(char) ? 0 : WIDE_CHARS.test(char) ? 1200 : 600) : charWidth(char);
    }
    const factor = (mono ? 1 : (info?.width ?? 1)) * (weight === 'bold' && !mono ? 1.07 : 1);
    return (units / 1000) * fontSize * factor;
}

/******************** Values ********************/

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const num = (value: unknown, fallback: number, min: number, max: number) => {
    const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
    return Number.isFinite(n) ? clamp(n, min, max) : fallback;
};

const r2 = (value: number) => Math.round(value * 100) / 100;

const COLOR = /^(#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(?:rgb|hsl)a?\([\d\s.,%/+-]+\)|[a-z]{3,30})$/i;

/**
 * The ink color of a description: the color of a preset, a valid CSS color, or the blue preset.
 * @group Function
 */
export function stampInkColor(color: string | null | undefined): string {
    const value = (color ?? '').trim();
    if (value in STAMP_INKS) return STAMP_INKS[value as StampInk];
    if (/^[0-9a-f]{6}$/i.test(value)) return `#${value}`;
    return COLOR.test(value) ? value : STAMP_INKS.blue;
}

/**
 * A description with every property set, the numbers within their limits.
 * @group Function
 */
export function normalizeStampConfig(config: StampConfig | null | undefined): Required<StampConfig> {
    const value = { ...STAMP_DEFAULT_CONFIG, ...(config ?? {}) } as Required<StampConfig>;
    const d = STAMP_DEFAULT_CONFIG;
    const optionalSize = (size: unknown) => (size == null || size === '' ? null : num(size, 0, 4, 80) || null);
    return {
        ...value,
        shape: ['round', 'oval', 'rectangle'].includes(value.shape) ? value.shape : d.shape,
        topText: String(value.topText ?? ''),
        bottomText: String(value.bottomText ?? ''),
        lines: Array.isArray(value.lines) ? value.lines.map((line) => String(line ?? '')) : [],
        emphasizeFirstLine: value.emphasizeFirstLine !== false,
        separator: ['none', 'star', 'dot', 'diamond'].includes(value.separator) ? value.separator : d.separator,
        borderStyle: ['single', 'double', 'dashed'].includes(value.borderStyle) ? value.borderStyle : d.borderStyle,
        borderWidth: num(value.borderWidth, d.borderWidth, 1, 8),
        cornerRadius: num(value.cornerRadius, d.cornerRadius, 0, 40),
        innerBorder: value.innerBorder !== false,
        fontFamily: String(value.fontFamily || d.fontFamily),
        fontWeight: value.fontWeight === 'normal' ? 'normal' : 'bold',
        textScale: num(value.textScale, d.textScale, 0.5, 1.5),
        topFontSize: optionalSize(value.topFontSize),
        centerFontSize: optionalSize(value.centerFontSize),
        bottomFontSize: optionalSize(value.bottomFontSize),
        rotation: num(value.rotation, d.rotation, -30, 30),
        opacity: num(value.opacity, d.opacity, 0.2, 1),
        texture: !!value.texture,
        textureIntensity: num(value.textureIntensity, d.textureIntensity, 0, 1),
        textureSeed: Math.round(num(value.textureSeed, d.textureSeed, 0, 9999))
    };
}

/**
 * Parses an ISO date (yyyy-MM-dd) as a local date, or a Date.
 */
export function parseStampDate(date: string | Date | null | undefined): Date | null {
    if (date instanceof Date) return isNaN(date.getTime()) ? null : date;
    if (typeof date !== 'string' || !date.trim()) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date.trim());
    const parsed = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(date);
    return isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * A date as an ISO date, yyyy-MM-dd, in local time.
 * @group Function
 */
export function stampIsoDate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Formats a date: `dd` and `d` for the day, `MM` and `M` for the month, `MMM` and `MMMM` for its name, `yyyy` and `yy` for the year.
 * @group Function
 */
export function formatStampDate(date: string | Date | null | undefined, format: string = 'dd/MM/yyyy', locale: string = 'en'): string {
    const value = parseStampDate(date);
    if (!value) return '';
    const monthName = (style: 'short' | 'long') => {
        try {
            return new Intl.DateTimeFormat(locale || 'en', { month: style, calendar: 'gregory' }).format(value);
        } catch {
            return new Intl.DateTimeFormat('en', { month: style }).format(value);
        }
    };
    const pad = (n: number) => String(n).padStart(2, '0');
    return format.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d/g, (token) => {
        switch (token) {
            case 'yyyy':
                return String(value.getFullYear());
            case 'yy':
                return pad(value.getFullYear() % 100);
            case 'MMMM':
                return monthName('long');
            case 'MMM':
                return monthName('short');
            case 'MM':
                return pad(value.getMonth() + 1);
            case 'M':
                return String(value.getMonth() + 1);
            case 'dd':
                return pad(value.getDate());
            default:
                return String(value.getDate());
        }
    });
}

/**
 * The text of the date line of a description, empty without a date.
 * @group Function
 */
export function stampDateText(config: StampConfig): string {
    const c = normalizeStampConfig(config);
    const date = formatStampDate(c.date, c.dateFormat, c.dateLocale);
    if (!date) return '';
    const label = c.dateLabel ?? '';
    return (label.includes('{date}') ? label.replace('{date}', date) : `${label} ${date}`).trim();
}

/**
 * The texts of a stamp in reading order: top text, centre lines, date line, bottom text.
 * @group Function
 */
export function stampTexts(config: StampConfig): string[] {
    const c = normalizeStampConfig(config);
    return [c.topText, ...c.lines, stampDateText(c), c.bottomText].map((text) => text.trim()).filter(Boolean);
}

/******************** Layout ********************/

/**
 * A text of a stamp layout, on a straight line or along an arc.
 * @group Interface
 */
export interface StampLayoutText {
    role: 'top' | 'bottom' | 'line' | 'date';
    value: string;
    x: number;
    y: number;
    fontSize: number;
    fontWeight: 'normal' | 'bold';
    /** Length the text is drawn on, never more than the room it has. */
    textLength: number;
    lengthAdjust: 'spacing' | 'spacingAndGlyphs';
    /** Identifier of the arc a curved text follows. */
    pathId?: string;
    rtl: boolean;
}

/**
 * A drawn shape of a stamp layout.
 * @group Interface
 */
export type StampLayoutShape =
    | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; strokeWidth: number; dash: string | null }
    | { kind: 'rect'; x: number; y: number; width: number; height: number; rx: number; strokeWidth: number; dash: string | null }
    | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; strokeWidth: number }
    | { kind: 'symbol'; d: string };

/**
 * Everything needed to draw a stamp, as computed by `stampLayout()`.
 * @group Interface
 */
export interface StampLayout {
    viewBox: string;
    width: number;
    height: number;
    transform: string | null;
    color: string;
    opacity: number;
    fontFamily: string;
    shapes: StampLayoutShape[];
    arcs: { id: string; d: string }[];
    texts: StampLayoutText[];
    filter: { id: string; seed: number; frequency: number; slope: number; intercept: number; displacement: number } | null;
}

type Ring = { a: number; b: number };

const point = (cx: number, cy: number, ring: Ring, t: number) => [cx + ring.a * Math.cos(t), cy + ring.b * Math.sin(t)];

function arcLength(ring: Ring, t1: number, t2: number): number {
    const steps = 96;
    const dt = (t2 - t1) / steps;
    let length = 0;
    for (let i = 0; i < steps; i++) {
        const t = t1 + (i + 0.5) * dt;
        length += Math.hypot(ring.a * Math.sin(t), ring.b * Math.cos(t)) * Math.abs(dt);
    }
    return length;
}

function arcPath(cx: number, cy: number, ring: Ring, t1: number, t2: number): string {
    const [x1, y1] = point(cx, cy, ring, t1);
    const [x2, y2] = point(cx, cy, ring, t2);
    const large = Math.abs(t2 - t1) > Math.PI ? 1 : 0;
    const sweep = t2 > t1 ? 1 : 0;
    return `M${r2(x1)} ${r2(y1)}A${r2(ring.a)} ${r2(ring.b)} 0 ${large} ${sweep} ${r2(x2)} ${r2(y2)}`;
}

function symbolPath(kind: 'star' | 'dot' | 'diamond', x: number, y: number, size: number): string {
    if (kind === 'dot') {
        const r = size * 0.38;
        return `M${r2(x - r)} ${r2(y)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0Z`;
    }
    if (kind === 'diamond') {
        return `M${r2(x)} ${r2(y - size)}L${r2(x + size * 0.62)} ${r2(y)}L${r2(x)} ${r2(y + size)}L${r2(x - size * 0.62)} ${r2(y)}Z`;
    }
    const points: string[] = [];
    for (let i = 0; i < 10; i++) {
        const radius = i % 2 ? size * 0.42 : size;
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        points.push(`${r2(x + radius * Math.cos(angle))} ${r2(y + radius * Math.sin(angle))}`);
    }
    return `M${points.join('L')}Z`;
}

type Item = { role: 'line' | 'date'; value: string; size: number };

/**
 * Lays the centre lines in the given box, shrinking them until each one fits the width it has at its height.
 * @param {function} widthAt - Room for a line whose box goes from y1 to y2, relative to the centre.
 */
function layCentre(items: Item[], cx: number, cy: number, maxHeight: number, widthAt: (y1: number, y2: number) => number, c: Required<StampConfig>): { texts: StampLayoutText[]; rules: { y: number; width: number }[] } {
    const texts: StampLayoutText[] = [];
    const rules: { y: number; width: number }[] = [];
    if (!items.length) return { texts, rules };
    const heightOf = (item: Item, k: number) => item.size * k * (item.role === 'date' ? 1.75 : 1.2);
    const total = (k: number) => items.reduce((sum, item) => sum + heightOf(item, k), 0);
    const boxes = (k: number) => {
        let top = -total(k) / 2;
        return items.map((item) => {
            const height = heightOf(item, k);
            const box = { top, bottom: top + height, size: item.size * k };
            top += height;
            return box;
        });
    };
    const fits = (k: number) => boxes(k).every((box, i) => stampTextWidth(items[i].value, box.size, c.fontFamily, c.fontWeight) <= widthAt(box.top, box.bottom));
    let k = Math.min(1, maxHeight / total(1));
    const floor = k * 0.55;
    while (k > floor && !fits(k)) k *= 0.96;
    boxes(k).forEach((box, i) => {
        const item = items[i];
        const room = Math.max(1, widthAt(box.top, box.bottom));
        let size = box.size;
        let width = stampTextWidth(item.value, size, c.fontFamily, c.fontWeight);
        if (width > room) {
            size = Math.floor(size * (room / width) * 100) / 100;
            width = Math.min(room, stampTextWidth(item.value, size, c.fontFamily, c.fontWeight));
        }
        const middle = (box.top + box.bottom) / 2;
        texts.push({
            role: item.role,
            value: item.value,
            x: r2(cx),
            y: r2(cy + middle + size * 0.36),
            fontSize: r2(size),
            fontWeight: item.role === 'date' ? 'bold' : c.fontWeight,
            textLength: r2(width),
            lengthAdjust: 'spacingAndGlyphs',
            rtl: RTL_CHARS.test(item.value)
        });
        if (item.role === 'date') {
            const gap = (box.bottom - box.top - box.size) / 2;
            rules.push({ y: r2(cy + box.top + gap * 0.35), width: widthAt(box.top, box.top) }, { y: r2(cy + box.bottom - gap * 0.35), width: widthAt(box.bottom, box.bottom) });
        }
    });
    return { texts, rules };
}

/**
 * Computes the drawing of a stamp: its viewBox, borders, arcs and texts with their font sizes fitted to the room they have.
 * @param {StampConfig} config - Description of the stamp.
 * @param {string} idPrefix - Prefix of the identifiers of the arcs and of the texture filter, unique in the page.
 * @group Function
 */
export function stampLayout(config: StampConfig | null | undefined, idPrefix: string = 'stamp'): StampLayout {
    const c = normalizeStampConfig(config);
    const bw = c.borderWidth;
    const dash = c.borderStyle === 'dashed' ? `${r2(bw * 3)} ${r2(bw * 2)}` : null;
    const shapes: StampLayoutShape[] = [];
    const arcs: { id: string; d: string }[] = [];
    const texts: StampLayoutText[] = [];
    const top = c.topText.trim();
    const bottom = c.bottomText.trim();
    const dateText = stampDateText(c);
    const lines = c.lines.map((line) => line.trim()).filter(Boolean);
    const emphasize = c.emphasizeFirstLine && lines.length > 1;
    const rtl = (text: string) => RTL_CHARS.test(text);
    let width: number;
    let height: number;
    let rotatedWidth: number;
    let rotatedHeight: number;
    const angle = (c.rotation * Math.PI) / 180;
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));

    if (c.shape === 'rectangle') {
        width = 300;
        const pad = bw * (c.borderStyle === 'double' ? 2.6 : 1) + 9 + c.cornerRadius * 0.15;
        const room = width - 2 * pad;
        const scale = c.textScale;
        const fitSize = (text: string, size: number, available: number) => {
            const w = stampTextWidth(text, size, c.fontFamily, c.fontWeight);
            return w > available ? { size: size * (available / w), width: available } : { size, width: w };
        };
        const single = lines.length + (dateText ? 1 : 0) <= 1 && !top && !bottom;
        const items: Item[] = [
            ...lines.map((value, index) => ({ role: 'line' as const, value, size: (c.centerFontSize ?? (single ? 40 : 17) * scale) * (emphasize && index === 0 ? 1.3 : 1) })),
            ...(dateText ? [{ role: 'date' as const, value: dateText, size: (c.centerFontSize ?? 16 * scale) * 0.95 }] : [])
        ];
        let y = pad;
        const topSize = c.topFontSize ?? 23 * scale;
        const separatorRoom = top && c.separator !== 'none' ? topSize * 2.6 : 0;
        const topFit = top ? fitSize(top, topSize, room - separatorRoom) : null;
        if (topFit) y += topFit.size * 1.25 + 7;
        const centreTop = y;
        const centreHeight = items.reduce((sum, item) => sum + item.size * (item.role === 'date' ? 1.75 : 1.2), 0);
        y += centreHeight;
        const bottomSize = c.bottomFontSize ?? 15 * scale;
        const bottomFit = bottom ? fitSize(bottom, bottomSize, room) : null;
        if (bottomFit) y += bottomFit.size * 1.25 + 7;
        height = Math.max(96, y + pad);
        const extra = (height - (y + pad)) / 2;
        // borders
        shapes.push({ kind: 'rect', x: r2(bw / 2 + 1), y: r2(bw / 2 + 1), width: r2(width - bw - 2), height: r2(height - bw - 2), rx: r2(c.cornerRadius), strokeWidth: r2(bw), dash });
        if (c.borderStyle === 'double') {
            const inset = bw * 1.9 + 1;
            shapes.push({ kind: 'rect', x: r2(inset), y: r2(inset), width: r2(width - 2 * inset), height: r2(height - 2 * inset), rx: r2(Math.max(0, c.cornerRadius - inset * 0.6)), strokeWidth: r2(bw * 0.5), dash: null });
        }
        const ruleWidth = Math.max(0.8, bw * 0.45);
        if (topFit) {
            const baseline = pad + extra + topFit.size * 0.95;
            texts.push({ role: 'top', value: top, x: width / 2, y: r2(baseline), fontSize: r2(topFit.size), fontWeight: c.fontWeight, textLength: r2(topFit.width), lengthAdjust: 'spacingAndGlyphs', rtl: rtl(top) });
            if (c.separator !== 'none') {
                const offset = topFit.width / 2 + topFit.size * 0.75;
                const symbolY = baseline - topFit.size * 0.36;
                shapes.push({ kind: 'symbol', d: symbolPath(c.separator, width / 2 - offset, symbolY, topFit.size * 0.42) });
                shapes.push({ kind: 'symbol', d: symbolPath(c.separator, width / 2 + offset, symbolY, topFit.size * 0.42) });
            }
            if (items.length || bottomFit) {
                const ruleY = pad + extra + topFit.size * 1.25 + 3;
                shapes.push({ kind: 'line', x1: r2(pad), y1: r2(ruleY), x2: r2(width - pad), y2: r2(ruleY), strokeWidth: r2(ruleWidth) });
            }
        }
        const centre = layCentre(items, width / 2, 0, Number.POSITIVE_INFINITY, () => room, c);
        const centreOffset = centreTop + extra + centreHeight / 2;
        for (const text of centre.texts) texts.push({ ...text, y: r2(text.y + centreOffset) });
        for (const rule of centre.rules) shapes.push({ kind: 'line', x1: r2(pad + room * 0.1), y1: r2(rule.y + centreOffset), x2: r2(width - pad - room * 0.1), y2: r2(rule.y + centreOffset), strokeWidth: r2(ruleWidth * 0.8) });
        if (bottomFit) {
            const ruleY = height - pad - extra - bottomFit.size * 1.25 - 3;
            if (items.length || topFit) shapes.push({ kind: 'line', x1: r2(pad), y1: r2(ruleY), x2: r2(width - pad), y2: r2(ruleY), strokeWidth: r2(ruleWidth) });
            texts.push({
                role: 'bottom',
                value: bottom,
                x: width / 2,
                y: r2(height - pad - extra - bottomFit.size * 0.3),
                fontSize: r2(bottomFit.size),
                fontWeight: c.fontWeight,
                textLength: r2(bottomFit.width),
                lengthAdjust: 'spacingAndGlyphs',
                rtl: rtl(bottom)
            });
        }
        rotatedWidth = width * cos + height * sin;
        rotatedHeight = width * sin + height * cos;
    } else {
        const A = c.shape === 'oval' ? 140 : 100;
        const B = c.shape === 'oval' ? 92 : 100;
        width = 2 * A;
        height = 2 * B;
        const cx = A;
        const cy = B;
        const outer: Ring = { a: A - bw / 2 - 1, b: B - bw / 2 - 1 };
        shapes.push({ kind: 'ellipse', cx, cy, rx: r2(outer.a), ry: r2(outer.b), strokeWidth: r2(bw), dash });
        let edge = bw + 1;
        if (c.borderStyle === 'double') {
            const offset = bw * 1.9;
            shapes.push({ kind: 'ellipse', cx, cy, rx: r2(outer.a - offset), ry: r2(outer.b - offset), strokeWidth: r2(bw * 0.5), dash: null });
            edge = bw / 2 + 1 + offset + bw * 0.25;
        }
        edge += 2.5;
        const ringed = !!(top || bottom);
        const band = B * 0.27;
        const innerWidth = Math.max(0.8, bw * 0.55);
        const bandOuter: Ring = { a: A - edge, b: B - edge };
        const centreRing: Ring = { a: bandOuter.a - band, b: bandOuter.b - band };
        if (ringed) {
            if (c.innerBorder) shapes.push({ kind: 'ellipse', cx, cy, rx: r2(centreRing.a), ry: r2(centreRing.b), strokeWidth: r2(innerWidth), dash: null });
            const mid: Ring = { a: bandOuter.a - band / 2, b: bandOuter.b - band / 2 };
            const desired = (size: number | null) => Math.min(band * 0.86, size ?? band * 0.6 * c.textScale);
            const both = !!(top && bottom);
            const separator = both && c.separator !== 'none' ? c.separator : null;
            const symbolSize = band * 0.24;
            const curved = (role: 'top' | 'bottom', text: string, size: number) => {
                const gap = both ? (separator ? (symbolSize * 2.4) / mid.b : 0.14) : 0;
                const span = both ? Math.PI - 2 * gap : Math.PI * 1.35;
                const centre = role === 'top' ? -Math.PI / 2 : Math.PI / 2;
                let fontSize = size;
                let ring: Ring = mid;
                let length = 0;
                for (let pass = 0; pass < 2; pass++) {
                    const shift = role === 'top' ? -fontSize * 0.36 : fontSize * 0.36;
                    ring = { a: mid.a + shift, b: mid.b + shift };
                    length = arcLength(ring, centre - span / 2, centre + span / 2) * 0.97;
                    const natural = stampTextWidth(text, fontSize, c.fontFamily, c.fontWeight) * 1.06;
                    if (natural > length) fontSize = Math.max(3, fontSize * (length / natural));
                }
                const natural = Math.min(length, stampTextWidth(text, fontSize, c.fontFamily, c.fontWeight) * 1.06);
                const id = `${idPrefix}_${role}`;
                const t1 = role === 'top' ? centre - span / 2 : centre + span / 2;
                const t2 = role === 'top' ? centre + span / 2 : centre - span / 2;
                arcs.push({ id, d: arcPath(cx, cy, ring, t1, t2) });
                texts.push({ role, value: text, x: 0, y: 0, fontSize: r2(fontSize), fontWeight: c.fontWeight, textLength: r2(natural), lengthAdjust: 'spacing', pathId: id, rtl: rtl(text) });
            };
            if (top) curved('top', top, desired(c.topFontSize));
            if (bottom) curved('bottom', bottom, desired(c.bottomFontSize) * (top ? 0.92 : 1));
            if (separator) {
                shapes.push({ kind: 'symbol', d: symbolPath(separator, cx - mid.a, cy, symbolSize) });
                shapes.push({ kind: 'symbol', d: symbolPath(separator, cx + mid.a, cy, symbolSize) });
            }
        }
        const area: Ring = ringed ? { a: centreRing.a - innerWidth - 3, b: centreRing.b - innerWidth - 3 } : { a: bandOuter.a - 2, b: bandOuter.b - 2 };
        const scale = c.textScale;
        const single = lines.length <= 1;
        const base = c.centerFontSize ?? area.b * (single ? (dateText ? 0.4 : 0.5) : 0.3) * scale;
        const items: Item[] = [
            ...lines.map((value, index) => ({ role: 'line' as const, value, size: base * (emphasize && index === 0 ? 1.3 : 1) })),
            ...(dateText ? [{ role: 'date' as const, value: dateText, size: c.centerFontSize ?? area.b * (lines.length ? 0.22 : 0.3) * scale }] : [])
        ];
        const widthAt = (y1: number, y2: number) => {
            const y = Math.max(Math.abs(y1), Math.abs(y2));
            return y >= area.b ? 0 : 2 * area.a * Math.sqrt(1 - (y / area.b) ** 2) * 0.92;
        };
        const centre = layCentre(items, cx, cy, area.b * 2 * 0.9, widthAt, c);
        texts.push(...centre.texts);
        const ruleWidth = Math.max(0.8, bw * 0.45);
        for (const rule of centre.rules) {
            const half = (rule.width / 0.92) * 0.46;
            if (half > 1) shapes.push({ kind: 'line', x1: r2(cx - half), y1: rule.y, x2: r2(cx + half), y2: rule.y, strokeWidth: r2(ruleWidth * 0.8) });
        }
        rotatedWidth = 2 * Math.sqrt(A * A * cos * cos + B * B * sin * sin);
        rotatedHeight = 2 * Math.sqrt(A * A * sin * sin + B * B * cos * cos);
    }

    const margin = 2 + (c.texture ? 3 : 0);
    const vbWidth = rotatedWidth + 2 * margin;
    const vbHeight = rotatedHeight + 2 * margin;
    const font = STAMP_FONTS[c.fontFamily]?.family ?? c.fontFamily;
    const intensity = c.textureIntensity;
    return {
        viewBox: `${r2(width / 2 - vbWidth / 2)} ${r2(height / 2 - vbHeight / 2)} ${r2(vbWidth)} ${r2(vbHeight)}`,
        width: r2(vbWidth),
        height: r2(vbHeight),
        transform: c.rotation ? `rotate(${r2(c.rotation)} ${r2(width / 2)} ${r2(height / 2)})` : null,
        color: stampInkColor(c.color),
        opacity: r2(c.opacity),
        fontFamily: font,
        shapes,
        arcs,
        texts,
        filter: c.texture ? { id: `${idPrefix}_ink`, seed: c.textureSeed, frequency: 0.55, slope: r2(-(4 + 10 * intensity)), intercept: r2(1 + (4 + 10 * intensity) * (0.66 - 0.17 * intensity)), displacement: r2(0.8 + 2.2 * intensity) } : null
    };
}

/******************** SVG ********************/

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/**
 * The stamp as an SVG document, with a transparent background unless `background` is set.
 * @param {StampConfig} config - Description of the stamp.
 * @param {StampExportOptions} options - Size and background.
 * @group Function
 */
export function stampToSVG(config: StampConfig | null | undefined, options: Pick<StampExportOptions, 'size' | 'background'> = {}): string {
    const layout = stampLayout(config, 'stamp');
    const width = Math.max(1, Math.round(options.size ?? 512));
    const height = Math.max(1, Math.round((width * layout.height) / layout.width));
    const color = escapeXml(layout.color);
    const parts: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${layout.viewBox}">`];
    if (options.background) {
        const [x, y, w, h] = layout.viewBox.split(' ');
        parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${escapeXml(stampInkColor(options.background))}"/>`);
    }
    parts.push('<defs>');
    if (layout.filter) {
        const f = layout.filter;
        parts.push(
            `<filter id="${f.id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">` +
                `<feTurbulence type="fractalNoise" baseFrequency="${f.frequency}" numOctaves="3" seed="${f.seed}" result="noise"/>` +
                `<feColorMatrix in="noise" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${f.slope} 0 0 0 ${f.intercept}" result="mask"/>` +
                `<feComposite in="SourceGraphic" in2="mask" operator="in" result="worn"/>` +
                `<feDisplacementMap in="worn" in2="noise" scale="${f.displacement}" xChannelSelector="R" yChannelSelector="G"/>` +
                `</filter>`
        );
    }
    for (const arc of layout.arcs) parts.push(`<path id="${arc.id}" d="${arc.d}" fill="none"/>`);
    parts.push('</defs>');
    parts.push(`<g${layout.transform ? ` transform="${layout.transform}"` : ''}${layout.filter ? ` filter="url(#${layout.filter.id})"` : ''} opacity="${layout.opacity}">`);
    for (const shape of layout.shapes) {
        const dash = 'dash' in shape && shape.dash ? ` stroke-dasharray="${shape.dash}"` : '';
        switch (shape.kind) {
            case 'ellipse':
                parts.push(`<ellipse cx="${shape.cx}" cy="${shape.cy}" rx="${shape.rx}" ry="${shape.ry}" fill="none" stroke="${color}" stroke-width="${shape.strokeWidth}"${dash}/>`);
                break;
            case 'rect':
                parts.push(`<rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" rx="${shape.rx}" fill="none" stroke="${color}" stroke-width="${shape.strokeWidth}"${dash}/>`);
                break;
            case 'line':
                parts.push(`<line x1="${shape.x1}" y1="${shape.y1}" x2="${shape.x2}" y2="${shape.y2}" stroke="${color}" stroke-width="${shape.strokeWidth}"/>`);
                break;
            default:
                parts.push(`<path d="${shape.d}" fill="${color}"/>`);
        }
    }
    const font = escapeXml(layout.fontFamily);
    for (const text of layout.texts) {
        const common = `font-family="${font}" font-size="${text.fontSize}" font-weight="${text.fontWeight}" fill="${color}" text-anchor="middle"${text.rtl ? ' direction="rtl"' : ''}`;
        const value = escapeXml(text.value);
        if (text.pathId) {
            parts.push(`<text ${common}><textPath href="#${text.pathId}" startOffset="50%" textLength="${text.textLength}" lengthAdjust="${text.lengthAdjust}">${value}</textPath></text>`);
        } else {
            parts.push(`<text x="${text.x}" y="${text.y}" ${common} textLength="${text.textLength}" lengthAdjust="${text.lengthAdjust}">${value}</text>`);
        }
    }
    parts.push('</g></svg>');
    return parts.join('');
}

/**
 * The stamp as a data URL: an SVG document, or a PNG image with a transparent background (in the browser only).
 * @param {StampConfig} config - Description of the stamp.
 * @param {StampExportType} type - Image format.
 * @param {StampExportOptions} options - Size, pixel density and background.
 * @group Function
 */
export async function stampToDataURL(config: StampConfig | null | undefined, type: StampExportType = 'png', options: StampExportOptions = {}): Promise<string> {
    if (type === 'svg') return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(stampToSVG(config, options));
    const canvas = await renderCanvas(config, options);
    return canvas.toDataURL('image/png');
}

/**
 * The stamp as a Blob: an SVG document, or a PNG image with a transparent background (in the browser only).
 * @param {StampConfig} config - Description of the stamp.
 * @param {StampExportType} type - Image format.
 * @param {StampExportOptions} options - Size, pixel density and background.
 * @group Function
 */
export async function stampToBlob(config: StampConfig | null | undefined, type: StampExportType = 'png', options: StampExportOptions = {}): Promise<Blob> {
    if (type === 'svg') return new Blob([stampToSVG(config, options)], { type: 'image/svg+xml' });
    const canvas = await renderCanvas(config, options);
    return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Stamp: the PNG image could not be created.'))), 'image/png'));
}

async function renderCanvas(config: StampConfig | null | undefined, options: StampExportOptions): Promise<HTMLCanvasElement> {
    if (typeof document === 'undefined' || typeof Image === 'undefined') throw new Error('Stamp: PNG export is only available in the browser.');
    const size = Math.max(1, options.size ?? 512);
    const scale = options.scale && options.scale > 0 ? options.scale : 1;
    const svg = stampToSVG(config, { size: size * scale, background: options.background });
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Stamp: the SVG image could not be loaded.'));
        image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth || size * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight || size * scale));
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
}

/**
 * Downloads a data URL or a Blob as a file.
 */
export function downloadStampFile(document: Document, data: string | Blob, filename: string) {
    const url = typeof data === 'string' ? data : URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof data !== 'string') setTimeout(() => URL.revokeObjectURL(url), 1000);
}
