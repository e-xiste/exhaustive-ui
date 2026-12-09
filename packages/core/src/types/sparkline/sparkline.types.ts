import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Sparkline.pt}
 * @group Interface
 */
export interface SparklinePassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the SVG element, with the img role and the summary as accessible name.
     */
    svg?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the qualitative range bands of a bullet chart.
     */
    range?: PassThroughOption<SVGRectElement, I>;
    /**
     * Used to pass attributes to the area under the line.
     */
    area?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the line.
     */
    line?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the path of the positive bars, the wins of a win-loss chart or the value bar of a bullet chart.
     */
    bars?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the path of the negative bars or the losses of a win-loss chart.
     */
    negativeBars?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the zero line of bar and win-loss charts.
     */
    baseline?: PassThroughOption<SVGLineElement, I>;
    /**
     * Used to pass attributes to the reference line, or the target of a bullet chart.
     */
    referenceLine?: PassThroughOption<SVGLineElement, I>;
    /**
     * Used to pass attributes to the markers.
     */
    marker?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the highlight of the active point.
     */
    activeMarker?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the tooltip's DOM element.
     */
    tooltip?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the live region that announces the active point.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in Sparkline component.
 * @see {@link SparklinePassThroughOptions}
 *
 * @template I Type of instance.
 */
export type SparklinePassThrough<I = unknown> = PassThrough<I, SparklinePassThroughOptions<I>>;

/**
 * Kind of chart.
 * - `line`: a line through the values.
 * - `area`: a line with the area below it filled.
 * - `bar`: a bar per value, negative values below the zero line.
 * - `winloss`: a bar up for each positive value and down for each negative one, whatever its size.
 * - `bullet`: the last value as a bar against a target, the reference line, on qualitative ranges.
 * @group Types
 */
export type SparklineType = 'line' | 'area' | 'bar' | 'winloss' | 'bullet';

/**
 * Shape of the line.
 * - `linear`: straight segments.
 * - `smooth`: a monotone curve, that never overshoots the values.
 * @group Types
 */
export type SparklineCurve = 'linear' | 'smooth';

/**
 * Points marked with a dot on a line or an area.
 * @group Types
 */
export type SparklineMarkers = 'none' | 'last' | 'minmax' | 'all';

/**
 * Value of the reference line: a number, or a statistic of the data.
 * @group Types
 */
export type SparklineReference = number | 'average' | 'median' | 'min' | 'max';

/**
 * A value with a label, shown in the tooltip.
 * @group Interface
 */
export interface SparklineDatum {
    /**
     * Value of the point; null or undefined leaves a gap.
     */
    value: number | null | undefined;
    /**
     * Label of the point, for example a date, shown in the tooltip and announced.
     */
    label?: string;
}

/**
 * Data of a sparkline: numbers or values with a label. A null value leaves a gap.
 * @group Types
 */
export type SparklineData = ReadonlyArray<number | null | undefined> | ReadonlyArray<SparklineDatum>;

/**
 * A point of the chart.
 * @group Interface
 */
export interface SparklinePoint {
    /**
     * Index of the point in the data.
     */
    index: number;
    /**
     * Value of the point.
     */
    value: number;
    /**
     * Label of the point, when the data has one.
     */
    label?: string;
    /**
     * Value formatted for display.
     */
    formattedValue: string;
}

/**
 * Statistics of the data, given to `summaryFormatter`.
 * @group Interface
 */
export interface SparklineSummary {
    /**
     * Kind of chart.
     */
    type: SparklineType;
    /**
     * Points with a value, gaps left out.
     */
    points: SparklinePoint[];
    /**
     * Number of values, gaps left out.
     */
    count: number;
    /**
     * Smallest value.
     */
    min: number | null;
    /**
     * Largest value.
     */
    max: number | null;
    /**
     * First value.
     */
    first: number | null;
    /**
     * Last value.
     */
    last: number | null;
    /**
     * Change from the first to the last value, in percent, or null when the first value is 0.
     */
    change: number | null;
    /**
     * Value of the reference line, the target of a bullet chart.
     */
    reference: number | null;
    /**
     * Number of positive values.
     */
    positives: number;
    /**
     * Number of negative values.
     */
    negatives: number;
    /**
     * The default summary, built from the labels.
     */
    text: string;
    /**
     * Formats a value like the tooltip does.
     */
    format: (value: number) => string;
}

/**
 * Texts of the component. `{name}` placeholders are replaced by the values.
 * @group Interface
 */
export interface SparklineLabels {
    /** Summary of an empty chart. */
    empty: string;
    /** Summary of one value: `{value}`. */
    single: string;
    /**
     * Range of the values: `{count}`, `{min}`, `{max}`. An ICU message: `{count, plural, one {...} other {...}}` chooses the form for the count, `#` is the count.
     * @defaultValue '{count, plural, one {# value} other {# values}} from {min} to {max}'
     */
    range: string;
    /** Last value: `{last}`. */
    last: string;
    /** Rise from the first value: `{change}`, a percentage. */
    up: string;
    /** Fall from the first value: `{change}`, a percentage. */
    down: string;
    /** No change from the first value. */
    unchanged: string;
    /** Reference line: `{reference}`. */
    reference: string;
    /**
     * Summary of a win-loss chart: `{count}`, `{wins}`, `{losses}`. An ICU message: each number can choose its plural form, `#` is the number.
     * @defaultValue '{count, plural, one {# result} other {# results}}, {wins, plural, one {# win} other {# wins}}, {losses, plural, one {# loss} other {# losses}}'
     */
    winloss: string;
    /** Summary of a bullet chart: `{value}`. */
    bullet: string;
    /** Target of a bullet chart: `{target}`. */
    target: string;
    /** A point with a label, in the tooltip and the announcement: `{label}`, `{value}`. */
    point: string;
    /** Position of the point, announced: `{position}`, `{count}`. */
    position: string;
}

/**
 * Event emitted when the active point changes.
 * @see {@link Sparkline.onPointChange}
 * @group Events
 */
export interface SparklinePointChangeEvent {
    /**
     * Browser event, a pointer or keyboard event.
     */
    originalEvent?: Event;
    /**
     * The active point, or null when no point is active anymore.
     */
    point: SparklinePoint | null;
}

/**
 * Context of the tooltip template.
 * @group Interface
 */
export interface SparklineTooltipTemplateContext {
    /**
     * The active point.
     */
    $implicit: SparklinePoint;
    /**
     * The active point.
     */
    point: SparklinePoint;
}

/**
 * Defines valid templates in Sparkline.
 * @group Templates
 */
export interface SparklineTemplates {
    /**
     * Custom content of the tooltip.
     * @param {SparklineTooltipTemplateContext} context - tooltip context.
     */
    tooltip(context: SparklineTooltipTemplateContext): TemplateRef<SparklineTooltipTemplateContext>;
}
