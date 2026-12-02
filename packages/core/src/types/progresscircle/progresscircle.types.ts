import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link ProgressCircle.pt}
 * @group Interface
 */
export interface ProgressCirclePassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host, with the progressbar role.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the SVG element that draws the ring.
     */
    svg?: PassThroughOption<SVGSVGElement, I>;
    /**
     * Used to pass attributes to the track circle, or to each track segment.
     */
    track?: PassThroughOption<SVGCircleElement, I>;
    /**
     * Used to pass attributes to the indicator circle that shows the progress, or to each filled segment.
     */
    indicator?: PassThroughOption<SVGCircleElement, I>;
    /**
     * Used to pass attributes to the element in the center that holds the value or the content template.
     */
    label?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in ProgressCircle.
 * @see {@link ProgressCirclePassThroughOptions}
 *
 * @template I Type of instance.
 */
export type ProgressCirclePassThrough<I = unknown> = PassThrough<I, ProgressCirclePassThroughOptions<I>>;

/**
 * Mode of the progress.
 * - `determinate`: the ring is filled up to the value.
 * - `indeterminate`: an arc turns around the ring while the duration is unknown.
 * @group Types
 */
export type ProgressCircleMode = 'determinate' | 'indeterminate';

/**
 * Preset size of the circle. Any other size is set with the `--p-progresscircle-size` CSS variable.
 * @group Types
 */
export type ProgressCircleSize = 'small' | 'large';

/**
 * Severity, the color of the indicator.
 * @group Types
 */
export type ProgressCircleSeverity = 'secondary' | 'success' | 'info' | 'warn' | 'danger' | 'contrast';

/**
 * Context of the content template.
 * @group Interface
 */
export interface ProgressCircleContentTemplateContext {
    /**
     * Current value, clamped between min and max, undefined in indeterminate mode or without value.
     */
    $implicit: number | undefined;
    /**
     * Current value, clamped between min and max, undefined in indeterminate mode or without value.
     */
    value: number | undefined;
    /**
     * Progress from 0 to 100.
     */
    percent: number;
    /**
     * Minimum value.
     */
    min: number;
    /**
     * Maximum value.
     */
    max: number;
    /**
     * Number of complete segments, when `segments` is set.
     */
    completedSegments: number;
}

/**
 * Defines valid templates in ProgressCircle.
 * @group Templates
 */
export interface ProgressCircleTemplates {
    /**
     * Custom content of the center of the circle, in place of the value.
     * @param {ProgressCircleContentTemplateContext} context - content context.
     */
    content(context: ProgressCircleContentTemplateContext): TemplateRef<ProgressCircleContentTemplateContext>;
}
