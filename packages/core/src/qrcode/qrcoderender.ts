import type { QRCodeErrorCorrectionLevel, QRCodeFinderStyle, QRCodeModuleStyle } from '@exhaustive-ui/core/types/qrcode';
import { QrCode, QrEcc } from './qrcodegen';

/**
 * The modules of an encoded QR code, with the area behind the icon cleared.
 * @hidden
 */
export interface QRCodeMatrix {
    /** Number of modules on a side, without the quiet zone. */
    size: number;
    /** Version of the symbol, 1 to 40. */
    version: number;
    /** Error correction level actually used: it can be higher than the requested one when it fits in the same version. */
    errorCorrectionLevel: QRCodeErrorCorrectionLevel;
    /** Mask pattern, 0 to 7. */
    mask: number;
    /** Dark modules, by row then column. */
    modules: boolean[][];
    /** The cleared square behind the icon, in modules, or null. */
    excavation: { x: number; y: number; size: number } | null;
}

const ECC: Record<QRCodeErrorCorrectionLevel, QrEcc> = { L: QrEcc.LOW, M: QrEcc.MEDIUM, Q: QrEcc.QUARTILE, H: QrEcc.HIGH };

const LEVELS: QRCodeErrorCorrectionLevel[] = ['L', 'M', 'Q', 'H'];

/**
 * Encodes a text, in numeric, alphanumeric or UTF-8 byte mode, in the smallest version that fits.
 * Throws a RangeError when the text does not fit in a version 40 symbol at that level.
 * @hidden
 */
export function encodeQRCode(value: string, level: QRCodeErrorCorrectionLevel): QRCodeMatrix {
    const qr = QrCode.encodeText(value, ECC[level] ?? QrEcc.MEDIUM);
    const size = qr.size;
    const modules: boolean[][] = [];

    for (let y = 0; y < size; y++) {
        const row: boolean[] = [];

        for (let x = 0; x < size; x++) row.push(qr.getModule(x, y));
        modules.push(row);
    }

    return { size, version: qr.version, errorCorrectionLevel: LEVELS[qr.errorCorrectionLevel.ordinal], mask: qr.mask, modules, excavation: null };
}

/**
 * Returns a copy of the matrix with a centered square cleared for an icon `iconModules` modules wide.
 * The square has the parity of the symbol, so that it is centered on whole modules, and never reaches the finder patterns.
 * @hidden
 */
export function excavateQRCode(matrix: QRCodeMatrix, iconModules: number): QRCodeMatrix {
    if (!(iconModules > 0)) return matrix;
    const size = matrix.size;
    let box = Math.min(Math.ceil(iconModules), size - 16);

    if ((size - box) % 2 !== 0) box++;
    if (box <= 0) return matrix;
    const start = (size - box) / 2;
    const modules = matrix.modules.map((row, y) => (y < start || y >= start + box ? row : row.map((dark, x) => dark && (x < start || x >= start + box))));

    return { ...matrix, modules, excavation: { x: start, y: start, size: box } };
}

/**
 * Whether a module belongs to one of the three 7x7 finder patterns.
 * @hidden
 */
export function isFinderModule(x: number, y: number, size: number): boolean {
    return (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
}

const n = (value: number) => Math.round(value * 1000) / 1000;

/**
 * SVG path of a rectangle with a radius per corner (top left, top right, bottom right, bottom left), drawn clockwise.
 */
function roundedRect(x: number, y: number, w: number, h: number, tl: number, tr: number, br: number, bl: number): string {
    let d = `M${n(x + tl)} ${n(y)}H${n(x + w - tr)}`;

    if (tr) d += `A${n(tr)} ${n(tr)} 0 0 1 ${n(x + w)} ${n(y + tr)}`;
    d += `V${n(y + h - br)}`;
    if (br) d += `A${n(br)} ${n(br)} 0 0 1 ${n(x + w - br)} ${n(y + h)}`;
    d += `H${n(x + bl)}`;
    if (bl) d += `A${n(bl)} ${n(bl)} 0 0 1 ${n(x)} ${n(y + h - bl)}`;
    d += `V${n(y + tl)}`;
    if (tl) d += `A${n(tl)} ${n(tl)} 0 0 1 ${n(x + tl)} ${n(y)}`;

    return d + 'Z';
}

/**
 * SVG path of the data modules, finder patterns excluded, in module units with the quiet zone as offset.
 * - `square`: horizontal runs of modules merged into rectangles.
 * - `rounded`: the corners that touch no other module are rounded, so that lines become pills and isolated modules dots.
 * - `dots`: one circle per module.
 * @hidden
 */
export function modulesPath(matrix: QRCodeMatrix, style: QRCodeModuleStyle, margin: number): string {
    const { size, modules } = matrix;
    const dark = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && modules[y][x] && !isFinderModule(x, y, size);
    const parts: string[] = [];

    for (let y = 0; y < size; y++) {
        if (style === 'square') {
            for (let x = 0; x < size; x++) {
                if (!dark(x, y)) continue;
                let run = 1;

                while (dark(x + run, y)) run++;
                parts.push(`M${x + margin} ${y + margin}h${run}v1h-${run}z`);
                x += run - 1;
            }

            continue;
        }

        for (let x = 0; x < size; x++) {
            if (!dark(x, y)) continue;
            const px = x + margin;
            const py = y + margin;

            if (style === 'dots') {
                const r = 0.45;

                parts.push(`M${n(px + 0.5 - r)} ${n(py + 0.5)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0z`);
            } else {
                const r = 0.5;
                const top = dark(x, y - 1);
                const bottom = dark(x, y + 1);
                const left = dark(x - 1, y);
                const right = dark(x + 1, y);

                parts.push(roundedRect(px, py, 1, 1, !top && !left ? r : 0, !top && !right ? r : 0, !bottom && !right ? r : 0, !bottom && !left ? r : 0));
            }
        }
    }

    return parts.join('');
}

/**
 * SVG path of the three finder patterns, to fill with the even-odd rule: a 7x7 ring and a 3x3 center.
 * @hidden
 */
export function findersPath(size: number, style: QRCodeFinderStyle, margin: number): string {
    const corners = [
        [0, 0],
        [size - 7, 0],
        [0, size - 7]
    ];

    return corners
        .map(([cx, cy]) => {
            const x = cx + margin;
            const y = cy + margin;

            if (style === 'rounded') {
                return roundedRect(x, y, 7, 7, 2, 2, 2, 2) + roundedRect(x + 1, y + 1, 5, 5, 1.25, 1.25, 1.25, 1.25) + roundedRect(x + 2, y + 2, 3, 3, 0.9, 0.9, 0.9, 0.9);
            }

            return `M${x} ${y}h7v7h-7z` + `M${x + 1} ${y + 1}h5v5h-5z` + `M${x + 2} ${y + 2}h3v3h-3z`;
        })
        .join('');
}
