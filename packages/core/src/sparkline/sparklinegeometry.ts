/*
 * Geometry of the Sparkline: pure functions that turn values into SVG path data.
 * Every chart is drawn in a 100 x 100 view box stretched to the size of the component
 * (preserveAspectRatio="none"); strokes and dots use vector-effect="non-scaling-stroke"
 * so that they keep their width in pixels whatever the aspect ratio.
 */

/** Width and height of the view box. */
export const SPARKLINE_VIEWBOX = 100;

/** Share of a bar slot left empty between two bars. */
const BAR_GAP = 0.2;

/** Half of the gap between the wins and the losses of a win-loss chart, in view box units. */
const WINLOSS_GAP = 4;

export interface SparklineSeries {
    values: (number | null)[];
    labels: (string | undefined)[];
}

export interface SparklineCoordinate {
    index: number;
    x: number;
    y: number;
}

/** Rounds to three decimals, enough for a 100 unit view box and short path data. */
export function round(value: number): number {
    return Math.round(value * 1000) / 1000;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function toNumber(value: unknown): number | null {
    if (value == null || value === '') return null;
    const number = typeof value === 'number' ? value : Number(value);

    return Number.isFinite(number) ? number : null;
}

/** Splits numbers or `{ value, label }` objects into values, null for a gap, and labels. */
export function normalizeSparklineData(data: ReadonlyArray<unknown> | null | undefined): SparklineSeries {
    const values: (number | null)[] = [];
    const labels: (string | undefined)[] = [];

    for (const item of data ?? []) {
        if (item !== null && typeof item === 'object') {
            const datum = item as { value?: unknown; label?: unknown };

            values.push(toNumber(datum.value));
            labels.push(datum.label == null ? undefined : String(datum.label));
        } else {
            values.push(toNumber(item));
            labels.push(undefined);
        }
    }

    return { values, labels };
}

/** The values without the gaps. */
export function definedValues(values: (number | null)[]): number[] {
    const result: number[] = [];

    for (const value of values) if (value !== null) result.push(value);

    return result;
}

export function average(values: number[]): number | null {
    if (!values.length) return null;
    let sum = 0;

    for (const value of values) sum += value;

    return sum / values.length;
}

export function median(values: number[]): number | null {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const middle = sorted.length >> 1;

    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function minOf(values: number[]): number | null {
    if (!values.length) return null;
    let result = values[0];

    for (const value of values) if (value < result) result = value;

    return result;
}

export function maxOf(values: number[]): number | null {
    if (!values.length) return null;
    let result = values[0];

    for (const value of values) if (value > result) result = value;

    return result;
}

/**
 * Lowest and highest values of the vertical scale (horizontal for a bullet chart).
 * `extra` values, the reference line or the target, are kept in view; bars always include 0.
 */
export function sparklineDomain(values: number[], options: { min?: number; max?: number; includeZero?: boolean; extra?: (number | null | undefined)[] }): [number, number] {
    const all = [...values];

    for (const value of options.extra ?? []) if (value != null && Number.isFinite(value)) all.push(value);
    if (options.includeZero) all.push(0);

    let lo = options.min ?? minOf(all) ?? 0;
    let hi = options.max ?? maxOf(all) ?? 1;

    if (lo > hi) [lo, hi] = [hi, lo];

    if (lo === hi) {
        if (options.min == null && options.max == null) {
            const pad = lo === 0 ? 1 : Math.abs(lo) * 0.1;

            lo -= pad;
            hi += pad;
        } else if (options.min == null) {
            lo = hi - 1;
        } else {
            hi = lo + 1;
        }
    }

    return [lo, hi];
}

/** Vertical position of a value, 0 at the top. */
export function scaleY(value: number, lo: number, hi: number): number {
    return round(clamp(SPARKLINE_VIEWBOX - ((value - lo) / (hi - lo)) * SPARKLINE_VIEWBOX, 0, SPARKLINE_VIEWBOX));
}

/** Horizontal position of a value of a bullet chart. */
export function scaleX(value: number, lo: number, hi: number): number {
    return round(clamp(((value - lo) / (hi - lo)) * SPARKLINE_VIEWBOX, 0, SPARKLINE_VIEWBOX));
}

/** Horizontal position of the point `index` of a line of `count` points. */
export function pointX(index: number, count: number): number {
    return count > 1 ? round((index * SPARKLINE_VIEWBOX) / (count - 1)) : SPARKLINE_VIEWBOX / 2;
}

/** Positions of the points of a line, null for a gap. */
export function lineCoordinates(values: (number | null)[], lo: number, hi: number): (SparklineCoordinate | null)[] {
    const count = values.length;

    return values.map((value, index) => (value === null ? null : { index, x: pointX(index, count), y: scaleY(value, lo, hi) }));
}

/** Runs of consecutive points, split at the gaps. */
export function segments(coordinates: (SparklineCoordinate | null)[]): SparklineCoordinate[][] {
    const result: SparklineCoordinate[][] = [];
    let current: SparklineCoordinate[] = [];

    for (const point of coordinates) {
        if (point) {
            current.push(point);
        } else if (current.length) {
            result.push(current);
            current = [];
        }
    }

    if (current.length) result.push(current);

    return result;
}

function sign(value: number): number {
    return value < 0 ? -1 : 1;
}

/** Tangents of a monotone cubic interpolation (Fritsch-Carlson, as in d3 curveMonotoneX). */
function monotoneTangents(points: SparklineCoordinate[]): number[] {
    const n = points.length;
    const tangents = new Array<number>(n).fill(0);

    for (let i = 1; i < n - 1; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        const p2 = points[i + 1];
        const h0 = p1.x - p0.x;
        const h1 = p2.x - p1.x;
        const s0 = h0 ? (p1.y - p0.y) / h0 : 0;
        const s1 = h1 ? (p2.y - p1.y) / h1 : 0;
        const p = (s0 * h1 + s1 * h0) / (h0 + h1);

        tangents[i] = (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
    }

    const endTangent = (a: SparklineCoordinate, b: SparklineCoordinate, neighbour: number) => {
        const h = b.x - a.x;

        return h ? (3 * ((b.y - a.y) / h) - neighbour) / 2 : neighbour;
    };

    if (n > 2) {
        tangents[0] = endTangent(points[0], points[1], tangents[1]);
        tangents[n - 1] = endTangent(points[n - 2], points[n - 1], tangents[n - 2]);
    }

    return tangents;
}

/** Path data of a run of points, from its first point, without the initial move. */
function segmentPath(points: SparklineCoordinate[], smooth: boolean): string {
    if (points.length < 2) return '';

    if (!smooth || points.length < 3) {
        let d = '';

        for (let i = 1; i < points.length; i++) d += `L${points[i].x} ${points[i].y}`;

        return d;
    }

    const tangents = monotoneTangents(points);
    let d = '';

    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        const dx = (b.x - a.x) / 3;

        d += `C${round(a.x + dx)} ${round(a.y + dx * tangents[i - 1])} ${round(b.x - dx)} ${round(b.y - dx * tangents[i])} ${b.x} ${b.y}`;
    }

    return d;
}

/** Path data of the line, one subpath per run of points; a lone point is a zero-length subpath, drawn as a dot by the round caps. */
export function linePath(runs: SparklineCoordinate[][], smooth: boolean): string {
    let d = '';

    for (const run of runs) d += run.length < 2 ? `M${run[0].x} ${run[0].y}h0` : `M${run[0].x} ${run[0].y}${segmentPath(run, smooth)}`;

    return d;
}

/** Path data of the area between the line and the baseline `y`, one closed subpath per run of points. */
export function areaPath(runs: SparklineCoordinate[][], smooth: boolean, baseline: number): string {
    let d = '';

    for (const run of runs) {
        if (run.length < 2) continue;
        const first = run[0];
        const last = run[run.length - 1];

        d += `M${first.x} ${baseline}L${first.x} ${first.y}${segmentPath(run, smooth)}L${last.x} ${baseline}Z`;
    }

    return d;
}

/** Path data of dots at the given points: zero-length segments drawn with round caps. */
export function dotsPath(points: { x: number; y: number }[]): string {
    let d = '';

    for (const point of points) d += `M${point.x} ${point.y}h0`;

    return d;
}

/** Horizontal position and width of the bar `index` of `count`. */
export function barSlot(index: number, count: number): { x: number; width: number } {
    const slot = SPARKLINE_VIEWBOX / Math.max(1, count);
    const gap = count > 1 ? slot * BAR_GAP : 0;

    return { x: round(index * slot + gap / 2), width: round(slot - gap) };
}

function rectPath(x: number, y0: number, width: number, y1: number): string {
    const top = Math.min(y0, y1);
    const bottom = Math.max(y0, y1);

    return `M${x} ${round(top)}h${width}V${round(bottom)}h${round(-width)}Z`;
}

/** Path data of the bar of a value, from the zero line. */
export function barRect(index: number, count: number, value: number, lo: number, hi: number): string {
    const { x, width } = barSlot(index, count);
    const zero = scaleY(clamp(0, lo, hi), lo, hi);

    return rectPath(x, zero, width, scaleY(value, lo, hi));
}

/** Path data of the positive and the negative bars. */
export function barPaths(values: (number | null)[], lo: number, hi: number): { positive: string; negative: string } {
    let positive = '';
    let negative = '';

    values.forEach((value, index) => {
        if (value === null) return;
        const rect = barRect(index, values.length, value, lo, hi);

        if (value < 0) negative += rect;
        else positive += rect;
    });

    return { positive, negative };
}

/** Path data of the win or loss bar of a value, none for 0. */
export function winLossRect(index: number, count: number, value: number): string {
    if (value === 0) return '';
    const { x, width } = barSlot(index, count);
    const middle = SPARKLINE_VIEWBOX / 2;

    return value > 0 ? rectPath(x, 0, width, middle - WINLOSS_GAP) : rectPath(x, middle + WINLOSS_GAP, width, SPARKLINE_VIEWBOX);
}

/** Path data of the wins and the losses. */
export function winLossPaths(values: (number | null)[]): { positive: string; negative: string } {
    let positive = '';
    let negative = '';

    values.forEach((value, index) => {
        if (value === null || value === 0) return;
        const rect = winLossRect(index, values.length, value);

        if (value < 0) negative += rect;
        else positive += rect;
    });

    return { positive, negative };
}

/** Bands of the qualitative ranges of a bullet chart, from `lo` to each threshold in turn. */
export function bulletRanges(thresholds: number[], lo: number, hi: number): { x: number; width: number }[] {
    const sorted = thresholds.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
    const result: { x: number; width: number }[] = [];
    let start = scaleX(lo, lo, hi);

    for (const threshold of sorted) {
        const end = scaleX(threshold, lo, hi);

        if (end > start) result.push({ x: start, width: round(end - start) });
        start = Math.max(start, end);
    }

    return result;
}

/** Path data of the value bar of a bullet chart, a third of the height in the middle. */
export function bulletBar(value: number, lo: number, hi: number): string {
    const zero = scaleX(clamp(0, lo, hi), lo, hi);
    const end = scaleX(value, lo, hi);
    const left = Math.min(zero, end);

    return `M${left} ${round(SPARKLINE_VIEWBOX / 3)}H${Math.max(zero, end)}V${round((2 * SPARKLINE_VIEWBOX) / 3)}H${left}Z`;
}

/** Index of the point or bar under a horizontal position, from 0 to 1, among `count`. */
export function indexAt(ratio: number, count: number, bars: boolean): number {
    if (count <= 0) return -1;
    const position = clamp(ratio, 0, 1);

    return bars ? Math.min(count - 1, Math.floor(position * count)) : Math.round(position * (count - 1));
}
