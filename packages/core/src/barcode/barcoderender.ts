import type { BarcodeSymbol } from './barcodeencode';

/** A rectangle, in pixels. */
export interface BarcodeRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

/** A line of human-readable text, in pixels. */
export interface BarcodeTextLine {
    text: string;
    /** One position per character, or a single one for the whole text. */
    x: number[];
    /** Baseline. */
    y: number;
    anchor: 'start' | 'middle' | 'end';
    fontSize: number;
}

/** Geometry of a barcode, shared by the SVG, the exported SVG and the PNG. */
export interface BarcodeLayout {
    width: number;
    height: number;
    bars: BarcodeRect[];
    bearers: BarcodeRect[];
    texts: BarcodeTextLine[];
    barsPath: string;
    bearersPath: string;
}

export interface BarcodeLayoutOptions {
    /** Width of a module, in pixels. */
    moduleWidth: number;
    /** Height of the bars, in pixels. */
    height: number;
    displayValue: boolean;
    fontSize: number;
    /** Quiet zone on each side, in modules; the recommended ones of the format when undefined. */
    margin?: number;
}

/** Average advance of a character, as a share of the font size: digits of monospace fonts are 0.6 em wide. */
const CHAR_WIDTH = 0.6;
/** Thickness of the bearer bars of ITF-14, in modules. */
const BEARER_MODULES = 4;
/** Largest vertical padding, in modules. */
const MAX_VERTICAL_PADDING = 4;
/** Size of the digits printed in the quiet zones of UPC, as a share of the font size. */
const SMALL_TEXT = 0.75;

const round = (value: number) => Math.round(value * 1000) / 1000;

function rectsPath(rects: BarcodeRect[]): string {
    return rects.map((r) => `M${round(r.x)} ${round(r.y)}h${round(r.width)}v${round(r.height)}h${round(-r.width)}z`).join('');
}

/** Lays a symbol out: bars, guard bars, bearer bars and text, with the quiet zones widened when a digit is printed in them. */
export function layoutBarcode(symbol: BarcodeSymbol, options: BarcodeLayoutOptions): BarcodeLayout {
    const mw = options.moduleWidth > 0 ? options.moduleWidth : 2;
    const barHeight = Math.max(1, options.height);
    const fontSize = Math.max(1, options.fontSize);
    const display = options.displayValue && symbol.texts.length > 0;
    const margin = options.margin != null && options.margin >= 0 ? options.margin : undefined;
    const quietLeft = (margin ?? symbol.quietZone[0]) * mw;
    const quietRight = (margin ?? symbol.quietZone[1]) * mw;
    const symbolWidth = symbol.modules.length * mw;

    // Room the text needs beyond the bars, on each side.
    let textLeft = 0;
    let textRight = 0;

    if (display) {
        for (const part of symbol.texts) {
            const size = part.small ? fontSize * SMALL_TEXT : fontSize;
            const charWidth = size * CHAR_WIDTH;
            const xs = part.x.map((x) => x * mw);
            const width = xs.length > 1 ? charWidth : charWidth * part.text.length;
            const from = part.anchor === 'end' ? xs[0] - width : part.anchor === 'start' ? xs[0] : Math.min(...xs) - width / 2;
            const to = part.anchor === 'end' ? xs[xs.length - 1] : part.anchor === 'start' ? xs[0] + width : Math.max(...xs) + width / 2;

            textLeft = Math.max(textLeft, -from);
            textRight = Math.max(textRight, to - symbolWidth);
        }
    }

    const left = Math.ceil(Math.max(quietLeft, textLeft));
    const right = Math.ceil(Math.max(quietRight, textRight));
    const width = left + symbolWidth + right;
    const padding = Math.min(margin ?? MAX_VERTICAL_PADDING, MAX_VERTICAL_PADDING) * mw;
    const bearer = symbol.bearer ? BEARER_MODULES * mw : 0;
    const top = padding + bearer;
    const barsBottom = top + barHeight;
    const gap = Math.round(fontSize * 0.2);
    const textBottom = display ? barsBottom + bearer + gap + fontSize : barsBottom + bearer;
    const height = Math.ceil(textBottom + padding);
    const guardHeight = barHeight + (display && symbol.guards ? gap + fontSize / 2 : 0);
    const bars: BarcodeRect[] = [];
    const modules = symbol.modules;

    for (let i = 0; i < modules.length;) {
        if (modules[i] !== '1') {
            i++;
            continue;
        }

        const guard = symbol.guards?.[i] === '1';
        let end = i + 1;

        while (end < modules.length && modules[end] === '1' && (symbol.guards?.[end] === '1') === guard) end++;
        bars.push({ x: left + i * mw, y: top, width: (end - i) * mw, height: guard ? guardHeight : barHeight });
        i = end;
    }

    const bearers: BarcodeRect[] = bearer
        ? [
              { x: 0, y: padding, width, height: bearer },
              { x: 0, y: barsBottom, width, height: bearer }
          ]
        : [];
    const baseline = round(barsBottom + bearer + gap + fontSize * 0.8);
    const texts: BarcodeTextLine[] = display
        ? symbol.texts.map((part) => ({
              text: part.text,
              x: part.x.map((x) => round(left + x * mw)),
              y: baseline,
              anchor: part.anchor,
              fontSize: round(part.small ? fontSize * SMALL_TEXT : fontSize)
          }))
        : [];

    return { width, height, bars, bearers, texts, barsPath: rectsPath(bars), bearersPath: rectsPath(bearers) };
}
