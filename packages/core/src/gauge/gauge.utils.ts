import type { GaugeRange, GaugeRangeSeverity, GaugeResolvedRange, GaugeScale } from '@exhaustive-ui/core/types/gauge';

/** A point of the SVG, in user units. */
export interface GaugePoint {
    x: number;
    y: number;
}

/** Severities given to the ranges that have neither `color` nor `severity`, in order. */
export const GAUGE_DEFAULT_SEVERITIES: GaugeRangeSeverity[] = ['success', 'warn', 'danger', 'info', 'secondary'];

/** Most ticks drawn, so that a tiny step on a large scale cannot freeze the page. */
const MAX_TICKS = 500;

/** Rounds a coordinate to 3 decimals, enough for SVG and stable in the server output. */
export function round(value: number): number {
    return Math.round(value * 1000) / 1000;
}

export function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

/** Position of a value on the scale, from 0 to 1. */
export function fractionOf(value: number, min: number, max: number): number {
    if (!(max > min) || !Number.isFinite(value)) return 0;

    return clamp((value - min) / (max - min), 0, 1);
}

/** Point at an angle in degrees, 0 at the top and clockwise, from a center. */
export function polar(cx: number, cy: number, radius: number, angle: number): GaugePoint {
    const radians = (angle * Math.PI) / 180;

    return { x: round(cx + radius * Math.sin(radians)), y: round(cy - radius * Math.cos(radians)) };
}

/** SVG path of an arc of circle between two angles in degrees, drawn from `from` to `to`, at most a whole turn minus a hair. */
export function arcPath(cx: number, cy: number, radius: number, from: number, to: number): string {
    let span = to - from;

    if (Math.abs(span) < 1e-6 || radius <= 0) return '';
    if (Math.abs(span) > 359.9) {
        span = Math.sign(span) * 359.9;
        to = from + span;
    }

    const start = polar(cx, cy, radius, from);
    const end = polar(cx, cy, radius, to);
    const large = Math.abs(span) > 180 ? 1 : 0;
    const sweep = span > 0 ? 1 : 0;

    return `M ${start.x} ${start.y} A ${round(radius)} ${round(radius)} 0 ${large} ${sweep} ${end.x} ${end.y}`;
}

/** Angles in degrees, between `from` and `to`, where the arc reaches its extreme left, right, top or bottom. */
export function arcExtremeAngles(from: number, to: number): number[] {
    const low = Math.min(from, to);
    const high = Math.max(from, to);
    const angles = [from, to];

    for (let angle = Math.ceil(low / 90) * 90; angle <= high; angle += 90) angles.push(angle);

    return angles;
}

/** A round interval, 1, 2, 2.5 or 5 times a power of ten, that divides the span in at most `maxIntervals` intervals. */
export function niceStep(span: number, maxIntervals: number): number {
    if (!(span > 0) || !(maxIntervals > 0)) return 1;
    const raw = span / maxIntervals;
    const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));

    for (const multiple of [1, 2, 2.5, 5, 10]) {
        if (multiple * magnitude >= raw - 1e-12) return multiple * magnitude;
    }

    return 10 * magnitude;
}

function clean(value: number): number {
    return parseFloat(value.toPrecision(12));
}

/** Values of the major and minor ticks of a scale. */
export function scaleTicks(min: number, max: number, scale: GaugeScale, maxIntervals: number, defaultMinorTicks: number): { major: number[]; minor: number[] } {
    if (!(max > min)) return { major: [], minor: [] };
    const epsilon = (max - min) * 1e-9;
    const minorTicks = Math.max(1, Math.round(scale.minorTicks ?? defaultMinorTicks));
    let major: number[];

    if (scale.ticks?.length) {
        major = [...new Set(scale.ticks.filter((value) => Number.isFinite(value) && value >= min - epsilon && value <= max + epsilon).map(clean))].sort((a, b) => a - b).slice(0, MAX_TICKS);
    } else {
        const step = scale.step && scale.step > 0 && (max - min) / scale.step <= MAX_TICKS ? scale.step : niceStep(max - min, maxIntervals);

        major = [];
        for (let index = Math.ceil((min - epsilon) / step); index * step <= max + epsilon && major.length < MAX_TICKS; index++) major.push(clean(index * step));
    }

    const minor: number[] = [];

    if (minorTicks > 1 && major.length > 1) {
        const intervals = major.slice(1).map((value, index) => value - major[index]);
        const regular = intervals.every((interval) => Math.abs(interval - intervals[0]) <= epsilon * 10);
        const bounds: [number, number][] = major.slice(1).map((value, index) => [major[index], value]);

        // A regular scale also has minor ticks before the first major tick and after the last one.
        if (regular) {
            bounds.unshift([major[0] - intervals[0], major[0]]);
            bounds.push([major[major.length - 1], major[major.length - 1] + intervals[0]]);
        }

        for (const [start, end] of bounds) {
            const minorStep = (end - start) / minorTicks;

            for (let index = 1; index < minorTicks && minor.length < MAX_TICKS; index++) {
                const value = clean(start + index * minorStep);

                if (value >= min - epsilon && value <= max + epsilon) minor.push(value);
            }
        }
    }

    return { major, minor };
}

/** The ranges clamped to the scale, without the empty ones, with their severity. */
export function resolveRanges(ranges: GaugeRange[] | null | undefined, min: number, max: number): GaugeResolvedRange[] {
    if (!ranges?.length || !(max > min)) return [];
    let automatic = 0;

    return ranges
        .map((range, index) => {
            const from = clamp(Number.isFinite(range?.from) ? (range.from as number) : min, min, max);
            const to = clamp(Number.isFinite(range?.to) ? (range.to as number) : max, min, max);
            const severity = range?.severity ?? GAUGE_DEFAULT_SEVERITIES[range?.color ? 0 : automatic++ % GAUGE_DEFAULT_SEVERITIES.length];

            return { ...range, from: Math.min(from, to), to: Math.max(from, to), severity, index };
        })
        .filter((range) => range.to > range.from);
}

/** The range a value is in: the last one that contains it, so that the higher range wins at a shared bound. */
export function activeRange(ranges: GaugeResolvedRange[], value: number | null): GaugeResolvedRange | null {
    if (value == null) return null;

    for (let index = ranges.length - 1; index >= 0; index--) {
        if (value >= ranges[index].from && value <= ranges[index].to) return ranges[index];
    }

    return null;
}
