import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Gauge.pt}
 * @group Interface
 */
export interface GaugePassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element, with the meter role.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the element that holds the SVG and the center template.
     */
    body?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the SVG element, hidden from assistive technologies.
     */
    svg?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the track, the full scale behind the value.
     */
    track?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the value arc or bar.
     */
    value?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the group of the colored ranges.
     */
    ranges?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to each colored range.
     */
    range?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the group of the ticks and their labels.
     */
    ticks?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to each major tick.
     */
    majorTick?: PassThroughOption<SVGLineElement, I>;
    /**
     * Used to pass attributes to each minor tick.
     */
    minorTick?: PassThroughOption<SVGLineElement, I>;
    /**
     * Used to pass attributes to each label of the scale.
     */
    tickLabel?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the needle of the radial gauge.
     */
    needle?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the circle at the base of the needle.
     */
    needleCap?: PassThroughOption<SVGCircleElement, I>;
    /**
     * Used to pass attributes to the pointer of the linear gauge.
     */
    pointer?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the text of the value.
     */
    valueText?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the label of the range the value is in.
     */
    rangeLabel?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the element that holds the center template.
     */
    center?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the visible caption of the `label` input.
     */
    label?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in Gauge component.
 * @see {@link GaugePassThroughOptions}
 *
 * @template I Type of instance.
 */
export type GaugePassThrough<I = unknown> = PassThrough<I, GaugePassThroughOptions<I>>;

/**
 * Shape of the gauge.
 * - `arc`: a thick arc filled up to the value, a half circle by default, with the value in the center.
 * - `radial`: a dial with ticks, labels and a needle.
 * - `linear`: a horizontal or vertical bar with a scale and a pointer.
 * @group Types
 */
export type GaugeType = 'arc' | 'radial' | 'linear';

/**
 * Direction of a linear gauge.
 * @group Types
 */
export type GaugeOrientation = 'horizontal' | 'vertical';

/**
 * Role of the gauge.
 * - `meter`: the WAI-ARIA meter role, with aria-valuenow, aria-valuemin, aria-valuemax and aria-valuetext.
 * - `img`: an image whose accessible name ends with the value text, for assistive technologies that do not support the meter role yet.
 * @group Types
 */
export type GaugeRole = 'meter' | 'img';

/**
 * Theme color of a range.
 * @group Types
 */
export type GaugeRangeSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

/**
 * A colored band of the scale, for example the good, warning and critical zones.
 * @group Interface
 */
export interface GaugeRange {
    /**
     * Start of the range, in the unit of the value. Defaults to `min`.
     */
    from?: number;
    /**
     * End of the range, in the unit of the value. Defaults to `max`.
     */
    to?: number;
    /**
     * Any CSS color. Takes precedence over `severity`.
     */
    color?: string;
    /**
     * Theme color of the range. Without `color` and `severity`, the ranges take the success, warn and danger colors in that order.
     */
    severity?: GaugeRangeSeverity;
    /**
     * Name of the range, for example "Critical". It is displayed under the value and read by screen readers when the value is in the range, so that the color is never the only information.
     */
    label?: string;
}

/**
 * Ticks and labels of the scale.
 * @group Interface
 */
export interface GaugeScale {
    /**
     * Interval between two major ticks. Defaults to a round step that gives 5 to 10 intervals.
     */
    step?: number;
    /**
     * Values of the major ticks, in place of `step`.
     */
    ticks?: number[];
    /**
     * Number of intervals between two major ticks, drawn with minor ticks. 1 draws no minor tick.
     */
    minorTicks?: number;
    /**
     * Whether the major ticks have a label.
     */
    labels?: boolean;
    /**
     * Formats the labels of the scale. Defaults to the number formatted for the locale of the application.
     */
    labelFormatter?: (value: number) => string;
}

/**
 * Texts of the component.
 * @group Interface
 */
export interface GaugeLabels {
    /** Accessible name of the gauge when it has no `ariaLabel`, `ariaLabelledBy` or `label`. */
    gauge: string;
    /** Value text when the value is null. */
    noValue: string;
}

/**
 * A range of the gauge, with its color and its bounds clamped to the scale.
 * @group Interface
 */
export interface GaugeResolvedRange extends GaugeRange {
    /**
     * Start of the range, within the scale.
     */
    from: number;
    /**
     * End of the range, within the scale.
     */
    to: number;
    /**
     * Severity of the range, from `severity` or from its position.
     */
    severity: GaugeRangeSeverity;
    /**
     * Position of the range in the `ranges` input.
     */
    index: number;
}

/**
 * Context of the center template.
 * @group Interface
 */
export interface GaugeCenterTemplateContext {
    /**
     * Value, clamped between `min` and `max`, null without value.
     */
    $implicit: number | null;
    /**
     * Value, clamped between `min` and `max`, null without value.
     */
    value: number | null;
    /**
     * Position of the value on the scale, from 0 to 100.
     */
    percent: number;
    /**
     * The value formatted by `valueFormatter`.
     */
    formattedValue: string;
    /**
     * The range the value is in, if any.
     */
    range: GaugeResolvedRange | null;
    /**
     * Minimum of the scale.
     */
    min: number;
    /**
     * Maximum of the scale.
     */
    max: number;
}

/**
 * Defines valid templates in Gauge.
 * @group Templates
 */
export interface GaugeTemplates {
    /**
     * Custom content in the center of an arc or radial gauge, in place of the value text.
     * @param {GaugeCenterTemplateContext} context - center context.
     */
    center(context: GaugeCenterTemplateContext): TemplateRef<GaugeCenterTemplateContext>;
}
