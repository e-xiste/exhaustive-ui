/*
 * Encoders of the linear barcodes of the Barcode component, written for ExhaustiveUI from the published
 * specifications: Code 128 (ISO/IEC 15417), EAN-13, EAN-8, UPC-A and UPC-E (ISO/IEC 15420, GS1 General
 * Specifications), Code 39 (ISO/IEC 16388), Interleaved 2 of 5 and ITF-14 (ISO/IEC 16390) and Codabar.
 */
import type { BarcodeErrorReason, BarcodeFormat } from '@exhaustive-ui/core/types/barcode';

/**
 * A piece of the human-readable text, placed under the bars.
 * Positions are in modules from the first bar of the symbol: negative in the left quiet zone, beyond the symbol in the right one.
 */
export interface BarcodeTextPart {
    /** Characters of the piece. */
    text: string;
    /** Center of each character, in modules, or a single position for the whole text. */
    x: number[];
    /** How the text is aligned on its position. */
    anchor: 'start' | 'middle' | 'end';
    /** Whether the piece is printed smaller, like the first and last digits of UPC-A. */
    small?: boolean;
}

/** An encoded barcode, ready to be drawn. */
export interface BarcodeSymbol {
    format: BarcodeFormat;
    /** One character per module: `1` for a dark module, `0` for a light one. */
    modules: string;
    /** Modules that extend into the text, the guard bars of EAN and UPC: `1` when the module is a guard. Null for the other formats. */
    guards: string | null;
    /** The encoded data, check digit or character included, as it is printed. */
    text: string;
    /** Human-readable text layout. */
    texts: BarcodeTextPart[];
    /** Recommended quiet zones on the left and the right, in modules. */
    quietZone: [number, number];
    /** Whether the symbol has bearer bars above and below, as ITF-14 does. */
    bearer: boolean;
}

/** Error thrown by the encoders, with a machine-readable reason. */
export class BarcodeEncodeError extends Error {
    constructor(
        readonly reason: BarcodeErrorReason,
        message: string
    ) {
        super(message);
        this.name = 'BarcodeEncodeError';
    }
}

/** Display names of the formats, used in the accessible name and the error messages. */
export const BARCODE_FORMAT_NAMES: Record<BarcodeFormat, string> = {
    code128: 'Code 128',
    ean13: 'EAN-13',
    ean8: 'EAN-8',
    upca: 'UPC-A',
    upce: 'UPC-E',
    code39: 'Code 39',
    itf14: 'ITF-14',
    itf: 'ITF',
    codabar: 'Codabar'
};

/** Ratio of a wide element to a narrow one in Code 39, ITF and Codabar. */
const WIDE = 3;

/******************** Helpers ********************/

/** Turns element widths, starting with a bar, into modules. */
function widthsToModules(widths: ArrayLike<number>, startDark = true): string {
    let modules = '';
    let dark = startDark;

    for (let i = 0; i < widths.length; i++) {
        modules += (dark ? '1' : '0').repeat(widths[i]);
        dark = !dark;
    }

    return modules;
}

/** Turns a narrow/wide pattern, `1` for wide, starting with a bar, into modules. */
function wideToModules(pattern: string, startDark = true): string {
    return widthsToModules(
        Array.from(pattern, (c) => (c === '1' ? WIDE : 1)),
        startDark
    );
}

function ensureDigits(value: string, name: string) {
    const index = value.search(/[^0-9]/);

    if (index >= 0) throw new BarcodeEncodeError('invalid-character', `${name} encodes digits only: "${value[index]}" at position ${index + 1} is not a digit.`);
}

/** GS1 check digit (EAN, UPC, ITF-14): weights 3 and 1 from the right. */
export function gs1CheckDigit(digits: string): number {
    let sum = 0;

    for (let i = digits.length - 1, weight = 3; i >= 0; i--, weight = 4 - weight) sum += Number(digits[i]) * weight;

    return (10 - (sum % 10)) % 10;
}

/** Appends the check digit to `length - 1` digits, or validates the last of `length` digits. */
function withCheckDigit(value: string, length: number, name: string): string {
    ensureDigits(value, name);

    if (value.length === length - 1) return value + gs1CheckDigit(value);
    if (value.length !== length) throw new BarcodeEncodeError('invalid-length', `${name} needs ${length - 1} digits, or ${length} with the check digit: the value has ${value.length}.`);
    const expected = gs1CheckDigit(value.slice(0, -1));

    if (Number(value[length - 1]) !== expected) throw new BarcodeEncodeError('invalid-check-digit', `the check digit of this ${name} should be ${expected}, not ${value[length - 1]}.`);

    return value;
}

function guardsOf(length: number, ranges: [number, number][]): string {
    const guards = new Array<string>(length).fill('0');

    for (const [start, end] of ranges) for (let i = start; i < end; i++) guards[i] = '1';

    return guards.join('');
}

/** Centers of `count` digits of 7 modules from `start`. */
function digitCenters(start: number, count: number): number[] {
    return Array.from({ length: count }, (_, i) => start + 7 * i + 3.5);
}

/******************** EAN / UPC ********************/

/** Left-hand odd parity (set A) patterns of the digits. */
const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
/** Right-hand patterns (set C), the complement of L. */
const EAN_R = EAN_L.map((p) => Array.from(p, (c) => (c === '1' ? '0' : '1')).join(''));
/** Left-hand even parity patterns (set B), R reversed. */
const EAN_G = EAN_R.map((p) => Array.from(p).reverse().join(''));
/** Parity of the six left digits of EAN-13 for each first digit: `L` odd, `G` even. */
const EAN13_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
/** Parity of the six digits of UPC-E with number system 0 for each check digit: `G` even, `L` odd. Number system 1 inverts it. */
const UPCE_PARITY = ['GGGLLL', 'GGLGLL', 'GGLLGL', 'GGLLLG', 'GLGGLL', 'GLLGGL', 'GLLLGG', 'GLGLGL', 'GLGLLG', 'GLLGLG'];

function eanDigit(digit: string, set: string): string {
    const n = Number(digit);

    return set === 'G' ? EAN_G[n] : set === 'R' ? EAN_R[n] : EAN_L[n];
}

function encodeEAN13(value: string): BarcodeSymbol {
    const data = withCheckDigit(value, 13, 'EAN-13');
    const parity = EAN13_PARITY[Number(data[0])];
    let modules = '101';

    for (let i = 1; i <= 6; i++) modules += eanDigit(data[i], parity[i - 1]);
    modules += '01010';
    for (let i = 7; i <= 12; i++) modules += eanDigit(data[i], 'R');
    modules += '101';

    return {
        format: 'ean13',
        modules,
        guards: guardsOf(95, [
            [0, 3],
            [45, 50],
            [92, 95]
        ]),
        text: data,
        texts: [
            { text: data[0], x: [-2], anchor: 'end' },
            { text: data.slice(1, 7), x: digitCenters(3, 6), anchor: 'middle' },
            { text: data.slice(7), x: digitCenters(50, 6), anchor: 'middle' }
        ],
        quietZone: [11, 7],
        bearer: false
    };
}

function encodeEAN8(value: string): BarcodeSymbol {
    const data = withCheckDigit(value, 8, 'EAN-8');
    let modules = '101';

    for (let i = 0; i < 4; i++) modules += eanDigit(data[i], 'L');
    modules += '01010';
    for (let i = 4; i < 8; i++) modules += eanDigit(data[i], 'R');
    modules += '101';

    return {
        format: 'ean8',
        modules,
        guards: guardsOf(67, [
            [0, 3],
            [31, 36],
            [64, 67]
        ]),
        text: data,
        texts: [
            { text: data.slice(0, 4), x: digitCenters(3, 4), anchor: 'middle' },
            { text: data.slice(4), x: digitCenters(36, 4), anchor: 'middle' }
        ],
        quietZone: [7, 7],
        bearer: false
    };
}

function encodeUPCA(value: string): BarcodeSymbol {
    const data = withCheckDigit(value, 12, 'UPC-A');
    let modules = '101';

    for (let i = 0; i < 6; i++) modules += eanDigit(data[i], 'L');
    modules += '01010';
    for (let i = 6; i < 12; i++) modules += eanDigit(data[i], 'R');
    modules += '101';

    return {
        format: 'upca',
        modules,
        // The bars of the first and the last digit are as long as the guards.
        guards: guardsOf(95, [
            [0, 10],
            [45, 50],
            [85, 95]
        ]),
        text: data,
        texts: [
            { text: data[0], x: [-2], anchor: 'end', small: true },
            { text: data.slice(1, 6), x: digitCenters(10, 5), anchor: 'middle' },
            { text: data.slice(6, 11), x: digitCenters(50, 5), anchor: 'middle' },
            { text: data[11], x: [97], anchor: 'start', small: true }
        ],
        quietZone: [9, 9],
        bearer: false
    };
}

/** Expands the six digits of a UPC-E number into the UPC-A number it stands for, without the check digit. */
export function expandUPCE(numberSystem: string, digits: string): string {
    const [d1, d2, d3, d4, d5, d6] = digits;
    let body: string;

    if (d6 === '0' || d6 === '1' || d6 === '2') body = `${d1}${d2}${d6}0000${d3}${d4}${d5}`;
    else if (d6 === '3') body = `${d1}${d2}${d3}00000${d4}${d5}`;
    else if (d6 === '4') body = `${d1}${d2}${d3}${d4}00000${d5}`;
    else body = `${d1}${d2}${d3}${d4}${d5}0000${d6}`;

    return numberSystem + body;
}

function encodeUPCE(value: string): BarcodeSymbol {
    ensureDigits(value, 'UPC-E');

    if (value.length < 6 || value.length > 8) throw new BarcodeEncodeError('invalid-length', `UPC-E needs 6 digits, 7 with the number system, or 8 with the check digit: the value has ${value.length}.`);
    const full = value.length === 6 ? '0' + value : value;
    const numberSystem = full[0];

    if (numberSystem !== '0' && numberSystem !== '1') throw new BarcodeEncodeError('invalid-character', `the number system of UPC-E, its first digit, is 0 or 1, not ${numberSystem}.`);
    const digits = full.slice(1, 7);
    const check = gs1CheckDigit(expandUPCE(numberSystem, digits));

    if (full.length === 8 && Number(full[7]) !== check) throw new BarcodeEncodeError('invalid-check-digit', `the check digit of this UPC-E should be ${check}, not ${full[7]}.`);
    const parity = UPCE_PARITY[check];
    let modules = '101';

    for (let i = 0; i < 6; i++) {
        const even = parity[i] === 'G';

        modules += eanDigit(digits[i], even === (numberSystem === '0') ? 'G' : 'L');
    }

    modules += '010101';
    const data = numberSystem + digits + check;

    return {
        format: 'upce',
        modules,
        guards: guardsOf(51, [
            [0, 3],
            [45, 51]
        ]),
        text: data,
        texts: [
            { text: numberSystem, x: [-2], anchor: 'end', small: true },
            { text: digits, x: digitCenters(3, 6), anchor: 'middle' },
            { text: String(check), x: [53], anchor: 'start', small: true }
        ],
        quietZone: [9, 7],
        bearer: false
    };
}

/******************** Code 128 ********************/

/** Element widths, bar first, of the 106 symbols of Code 128 and of the stop pattern. */
const CODE128_PATTERNS = [
    '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
    '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
    '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
    '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
    '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
    '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
    '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
    '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
    '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
    '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
    '114131', '311141', '411131', '211412', '211214', '211232', '2331112'
]; // prettier-ignore

const C128_SHIFT = 98;
const C128_CODE_C = 99;
const C128_CODE_B = 100;
const C128_CODE_A = 101;
const C128_START = { A: 103, B: 104, C: 105 } as const;
const C128_STOP = 106;

type Code128Set = 'A' | 'B' | 'C';

interface Code128Step {
    kind: 'char' | 'shift' | 'pair' | 'switch';
    to?: Code128Set;
}

/** Value of a character in code set A or B, -1 when the set does not have it. */
function code128Value(code: number, set: 'A' | 'B'): number {
    if (set === 'A') {
        if (code >= 32 && code <= 95) return code - 32;
        if (code >= 0 && code < 32) return code + 64;

        return -1;
    }

    return code >= 32 && code <= 127 ? code - 32 : -1;
}

/** Code set switch symbol, the same in every code set. */
function code128Switch(to: Code128Set): number {
    return to === 'C' ? C128_CODE_C : to === 'B' ? C128_CODE_B : C128_CODE_A;
}

/**
 * Code 128 symbol values, start and check symbol included, with the code sets chosen to make the shortest symbol:
 * a dynamic programming over the positions, with switches, shifts and digit pairs in set C.
 */
export function code128Values(value: string): number[] {
    const n = value.length;
    const codes = Array.from(value, (c) => c.charCodeAt(0));
    const bad = codes.findIndex((code) => code > 127);

    if (bad >= 0) throw new BarcodeEncodeError('invalid-character', `Code 128 encodes ASCII characters only: "${value[bad]}" at position ${bad + 1} is not one.`);
    const isDigit = (i: number) => i < n && codes[i] >= 48 && codes[i] <= 57;
    const sets: Code128Set[] = ['A', 'B', 'C'];
    // cost[i][set]: fewest symbols that encode value[i..] when set is the current code set.
    const cost: Record<Code128Set, number>[] = new Array(n + 1);
    const step: Partial<Record<Code128Set, Code128Step>>[] = new Array(n + 1);

    cost[n] = { A: 0, B: 0, C: 0 };
    step[n] = {};

    for (let i = n - 1; i >= 0; i--) {
        const direct: Record<Code128Set, number> = { A: Infinity, B: Infinity, C: Infinity };
        const directStep: Partial<Record<Code128Set, Code128Step>> = {};

        for (const set of sets) {
            if (set === 'C') {
                if (isDigit(i) && isDigit(i + 1)) {
                    direct.C = 1 + cost[i + 2].C;
                    directStep.C = { kind: 'pair' };
                }
            } else {
                const other = set === 'A' ? 'B' : 'A';

                if (code128Value(codes[i], set) >= 0) {
                    direct[set] = 1 + cost[i + 1][set];
                    directStep[set] = { kind: 'char' };
                } else if (code128Value(codes[i], other) >= 0) {
                    direct[set] = 2 + cost[i + 1][set];
                    directStep[set] = { kind: 'shift' };
                }
            }
        }

        cost[i] = { ...direct };
        step[i] = { ...directStep };

        for (const set of sets) {
            for (const to of sets) {
                if (to !== set && 1 + direct[to] < cost[i][set]) {
                    cost[i][set] = 1 + direct[to];
                    step[i][set] = { kind: 'switch', to };
                }
            }
        }
    }

    // The start symbol selects the first set; on a tie, B then C then A.
    let set: Code128Set = (['B', 'C', 'A'] as Code128Set[]).reduce((best, s) => (cost[0][s] < cost[0][best] ? s : best), 'B' as Code128Set);
    const values: number[] = [C128_START[set]];

    for (let i = 0; i < n;) {
        const action = step[i][set]!;

        if (action.kind === 'switch') {
            values.push(code128Switch(action.to!));
            set = action.to!;
            continue;
        }

        if (action.kind === 'pair') {
            values.push(Number(value.slice(i, i + 2)));
            i += 2;
        } else if (action.kind === 'shift') {
            values.push(C128_SHIFT, code128Value(codes[i], set === 'A' ? 'B' : 'A'));
            i++;
        } else {
            values.push(code128Value(codes[i], set as 'A' | 'B'));
            i++;
        }
    }

    let sum = values[0];

    for (let i = 1; i < values.length; i++) sum += values[i] * i;
    values.push(sum % 103);

    return values;
}

function encodeCode128(value: string): BarcodeSymbol {
    const values = code128Values(value);
    const modules = values.map((v) => widthsToModules(Array.from(CODE128_PATTERNS[v], Number))).join('') + widthsToModules(Array.from(CODE128_PATTERNS[C128_STOP], Number));
    // Control characters cannot be printed.
    const text = value.replace(/[\x00-\x1f\x7f]/g, ' ');

    return { format: 'code128', modules, guards: null, text, texts: centered(text, modules.length), quietZone: [10, 10], bearer: false };
}

function centered(text: string, length: number): BarcodeTextPart[] {
    return [{ text, x: [length / 2], anchor: 'middle' }];
}

/******************** Code 39 ********************/

/** Characters of Code 39, in the order of their check values. */
const CODE39_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';
/** Narrow/wide patterns, `1` wide, of the 9 elements of each character, bar first; the last one is the `*` start/stop. */
const CODE39_PATTERNS = [
    '000110100', '100100001', '001100001', '101100000', '000110001', '100110000', '001110000', '000100101', '100100100', '001100100',
    '100001001', '001001001', '101001000', '000011001', '100011000', '001011000', '000001101', '100001100', '001001100', '000011100',
    '100000011', '001000011', '101000010', '000010011', '100010010', '001010010', '000000111', '100000110', '001000110', '000010110',
    '110000001', '011000001', '111000000', '010010001', '110010000', '011010000', '010000101', '110000100', '011000100', '010101000',
    '010100010', '010001010', '000101010', '010010100'
]; // prettier-ignore

/** Mod 43 check character of Code 39. */
export function code39CheckCharacter(value: string): string {
    let sum = 0;

    for (const c of value) sum += CODE39_CHARS.indexOf(c);

    return CODE39_CHARS[sum % 43];
}

function encodeCode39(value: string, checksum: boolean): BarcodeSymbol {
    for (let i = 0; i < value.length; i++) {
        if (CODE39_CHARS.indexOf(value[i]) < 0) {
            const hint = /[a-z]/.test(value[i]) ? ' Code 39 has upper case letters only.' : '';

            throw new BarcodeEncodeError('invalid-character', `Code 39 cannot encode "${value[i]}" at position ${i + 1}.${hint}`);
        }
    }

    const data = checksum ? value + code39CheckCharacter(value) : value;
    const star = CODE39_PATTERNS[43];
    const modules = [star, ...Array.from(data, (c) => CODE39_PATTERNS[CODE39_CHARS.indexOf(c)]), star].map((p) => wideToModules(p)).join('0');

    return { format: 'code39', modules, guards: null, text: data, texts: centered(data, modules.length), quietZone: [10, 10], bearer: false };
}

/******************** Interleaved 2 of 5 ********************/

/** Narrow/wide patterns of the digits of Interleaved 2 of 5, `1` wide. */
const ITF_PATTERNS = ['00110', '10001', '01001', '11000', '00101', '10100', '01100', '00011', '10010', '01010'];

function interleave(data: string): string {
    let modules = widthsToModules([1, 1, 1, 1]);

    for (let i = 0; i < data.length; i += 2) {
        const bars = ITF_PATTERNS[Number(data[i])];
        const spaces = ITF_PATTERNS[Number(data[i + 1])];

        for (let k = 0; k < 5; k++) modules += '1'.repeat(bars[k] === '1' ? WIDE : 1) + '0'.repeat(spaces[k] === '1' ? WIDE : 1);
    }

    return modules + '1'.repeat(WIDE) + '01';
}

function encodeITF14(value: string): BarcodeSymbol {
    const data = withCheckDigit(value, 14, 'ITF-14');
    const modules = interleave(data);

    return { format: 'itf14', modules, guards: null, text: data, texts: centered(data, modules.length), quietZone: [10, 10], bearer: true };
}

function encodeITF(value: string, checksum: boolean): BarcodeSymbol {
    ensureDigits(value, 'ITF');
    const data = checksum ? value + gs1CheckDigit(value) : value;

    if (!data.length || data.length % 2) {
        throw new BarcodeEncodeError('invalid-length', `ITF encodes an even number of digits${checksum ? ', check digit included' : ''}: the value has ${data.length}. Add a leading 0.`);
    }

    const modules = interleave(data);

    return { format: 'itf', modules, guards: null, text: data, texts: centered(data, modules.length), quietZone: [10, 10], bearer: false };
}

/******************** Codabar ********************/

const CODABAR_CHARS = '0123456789-$:/.+ABCD';
/** Narrow/wide patterns of the 7 elements of each Codabar character, bar first, `1` wide. */
const CODABAR_PATTERNS = [
    '0000011', '0000110', '0001001', '1100000', '0010010', '1000010', '0100001', '0100100', '0110000', '1001000',
    '0001100', '0011000', '1000101', '1010001', '1010100', '0010101', '0011010', '0101001', '0001011', '0001110'
]; // prettier-ignore

function encodeCodabar(value: string): BarcodeSymbol {
    const upper = value.toUpperCase();
    const hasEnds = /^[A-D]/.test(upper) && /[A-D]$/.test(upper) && upper.length >= 2;
    const body = hasEnds ? upper.slice(1, -1) : upper;

    for (let i = 0; i < body.length; i++) {
        if (CODABAR_CHARS.indexOf(body[i]) < 0 || CODABAR_CHARS.indexOf(body[i]) > 15) {
            throw new BarcodeEncodeError('invalid-character', `Codabar encodes digits and - $ : / . + between the start and stop letters A to D: "${value[i + (hasEnds ? 1 : 0)]}" at position ${i + 1 + (hasEnds ? 1 : 0)} is not allowed.`);
        }
    }

    const full = hasEnds ? upper : `A${upper}A`;
    const modules = Array.from(full, (c) => wideToModules(CODABAR_PATTERNS[CODABAR_CHARS.indexOf(c)])).join('0');

    return { format: 'codabar', modules, guards: null, text: body, texts: centered(body, modules.length), quietZone: [10, 10], bearer: false };
}

/******************** Entry point ********************/

/**
 * Encodes a value in a format.
 * @param value The data. EAN, UPC and ITF-14 take the digits with or without the check digit: it is computed when missing, validated when given.
 * @param format The symbology.
 * @param checksum Whether to add the optional check character of Code 39 (mod 43) and ITF (mod 10).
 * @throws BarcodeEncodeError when the value cannot be encoded.
 */
export function encodeBarcode(value: string, format: BarcodeFormat, checksum = false): BarcodeSymbol {
    if (!value) throw new BarcodeEncodeError('invalid-length', 'the value is empty.');

    switch (format) {
        case 'code128':
            return encodeCode128(value);
        case 'ean13':
            return encodeEAN13(value);
        case 'ean8':
            return encodeEAN8(value);
        case 'upca':
            return encodeUPCA(value);
        case 'upce':
            return encodeUPCE(value);
        case 'code39':
            return encodeCode39(value, checksum);
        case 'itf14':
            return encodeITF14(value);
        case 'itf':
            return encodeITF(value, checksum);
        case 'codabar':
            return encodeCodabar(value);
        default:
            throw new BarcodeEncodeError('invalid-format', `unknown format "${format}". Use code128, ean13, ean8, upca, upce, code39, itf14, itf or codabar.`);
    }
}
