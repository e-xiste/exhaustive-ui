import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Heatmap.pt}
 * @group Interface
 */
export interface HeatmapPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the element around the SVG, measured to fit the width and scrolled when the cells do not fit.
     */
    body?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the SVG element, with the grid role.
     */
    svg?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the row of the x axis labels.
     */
    xAxis?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the labels of the x axis, the column headers.
     */
    xAxisLabel?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the rows.
     */
    row?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the labels of the y axis, the row headers.
     */
    yAxisLabel?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the cells, with the gridcell role.
     */
    cell?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the colored rectangle of the cells.
     */
    cellRect?: PassThroughOption<SVGRectElement, I>;
    /**
     * Used to pass attributes to the value shown in the cells.
     */
    cellLabel?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the tooltip's DOM element.
     */
    tooltip?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the legend's DOM element.
     */
    legend?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the texts at the ends of the legend.
     */
    legendLabel?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the color swatches of the legend.
     */
    legendSwatch?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the visually hidden summary that describes the grid.
     */
    summary?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in Heatmap component.
 * @see {@link HeatmapPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type HeatmapPassThrough<I = unknown> = PassThrough<I, HeatmapPassThroughOptions<I>>;

/**
 * Kind of color scale.
 * - `sequential`: from a light to a dark shade of the primary color, for values that go from low to high.
 * - `diverging`: two colors on each side of a neutral middle, for values above and below a center such as 0.
 * @group Types
 */
export type HeatmapScaleType = 'sequential' | 'diverging';

/**
 * Position of the labels of the x axis.
 * @group Types
 */
export type HeatmapAxisPosition = 'top' | 'bottom';

/**
 * A value at the crossing of an x and a y category.
 * @group Interface
 */
export interface HeatmapDatum {
    /**
     * Category of the column: one of `xLabels`, or its index.
     */
    x: string | number;
    /**
     * Category of the row: one of `yLabels`, or its index.
     */
    y: string | number;
    /**
     * Value of the cell; null or undefined leaves it empty.
     */
    value: number | null | undefined;
}

/**
 * Data of a heatmap: a matrix of rows of values, or a list of `{ x, y, value }`. A null value leaves the cell empty.
 * @group Types
 */
export type HeatmapData = ReadonlyArray<ReadonlyArray<number | null | undefined>> | ReadonlyArray<HeatmapDatum>;

/**
 * A computed color scale.
 * @group Interface
 */
export interface HeatmapScale {
    /**
     * Kind of scale.
     */
    type: HeatmapScaleType;
    /**
     * Number of color levels.
     */
    steps: number;
    /**
     * Lowest value of the scale.
     */
    min: number;
    /**
     * Highest value of the scale.
     */
    max: number;
    /**
     * Neutral middle of a diverging scale.
     */
    center: number;
}

/**
 * Tone of a level, from its intensity, which picks the color of the text drawn on it.
 * @group Types
 */
export type HeatmapTone = 'low' | 'medium' | 'high';

/**
 * Color of a level of the scale, read by the styles.
 * @group Interface
 */
export interface HeatmapLevelColor {
    /**
     * Index of the level, from 0, the lowest values; -1 for an empty cell.
     */
    level: number;
    /**
     * Position of the level on the scale, from 0 to 1.
     */
    position: number;
    /**
     * Side of a diverging scale, null for a sequential scale.
     */
    side: 'negative' | 'middle' | 'positive' | null;
    /**
     * Strength of the color, from 0, the lightest shade or the middle, to 1.
     */
    intensity: number;
    /**
     * Tone of the color, which picks the text color of the value: `low` for the lightest levels, `medium`, and `high` for the strongest.
     */
    tone: HeatmapTone;
    /**
     * Color of a custom scale given with `colors`, otherwise undefined and drawn by the design tokens.
     */
    color?: string;
    /**
     * Text color with the best contrast on a custom hex or rgb color, black or white; undefined otherwise.
     */
    textColor?: string;
}

/**
 * A swatch of the legend.
 * @group Interface
 */
export interface HeatmapLegendItem extends HeatmapLevelColor {
    /**
     * Lowest value of the level.
     */
    from: number;
    /**
     * Highest value of the level.
     */
    to: number;
}

/**
 * A cell of the heatmap.
 * @group Interface
 */
export interface HeatmapCell {
    /**
     * Index of the column.
     */
    x: number;
    /**
     * Index of the row.
     */
    y: number;
    /**
     * Label of the column.
     */
    xLabel: string;
    /**
     * Label of the row.
     */
    yLabel: string;
    /**
     * Value of the cell, null when it is empty.
     */
    value: number | null;
    /**
     * Value formatted with `valueFormatter` or the locale, or the empty text.
     */
    formattedValue: string;
    /**
     * Level of the color scale, from 0; -1 for an empty cell.
     */
    level: number;
}

/**
 * Custom cell click event.
 * @see {@link Heatmap.cellClick}
 * @group Events
 */
export interface HeatmapCellClickEvent {
    /**
     * Browser event: a click, or the Enter or Space key.
     */
    originalEvent: Event;
    /**
     * The cell.
     */
    cell: HeatmapCell;
}

/**
 * Texts of Heatmap. `{name}` placeholders are replaced by the values.
 * @group Interface
 */
export interface HeatmapLabels {
    /**
     * Accessible name of a cell, from `{x}`, `{y}` and `{value}`.
     * @defaultValue '{y}, {x}: {value}'
     */
    cell: string;
    /**
     * Value of an empty cell.
     * @defaultValue 'no data'
     */
    empty: string;
    /**
     * Summary of the grid, from `{rows}`, `{columns}`, `{min}` and `{max}`. ICU plural messages choose the form for the number: `{rows, plural, one {# row} other {# rows}}`, `#` is the number.
     * @defaultValue '{rows, plural, one {# row} other {# rows}} by {columns, plural, one {# column} other {# columns}}, values from {min} to {max}'
     */
    summary: string;
    /**
     * Part of the summary with the number of empty cells, `{count}`. An ICU plural message on `count`, `#` is the number.
     * @defaultValue '{count, plural, one {# empty cell} other {# empty cells}}'
     */
    emptyCount: string;
    /**
     * Part of the summary that explains a sequential scale, from `{steps}`, the number of colors. An ICU plural message on `steps`, `#` is the number.
     * @defaultValue '{steps, plural, one {# color level} other {# color levels}}, darker for higher values'
     */
    sequential: string;
    /**
     * Part of the summary that explains a diverging scale, from `{steps}`, the number of colors, and `{center}`. An ICU plural message on `steps`, `#` is the number.
     * @defaultValue '{steps, plural, one {# color level} other {# color levels}}, two colors below and above {center}'
     */
    diverging: string;
    /**
     * Summary of a grid without any value.
     * @defaultValue 'No data'
     */
    noData: string;
}

/**
 * Context of the tooltip template.
 * @group Interface
 */
export interface HeatmapTooltipTemplateContext {
    /**
     * The hovered or focused cell.
     */
    $implicit: HeatmapCell;
    /**
     * The hovered or focused cell.
     */
    cell: HeatmapCell;
}

/**
 * Defines valid templates in Heatmap.
 * @group Templates
 */
export interface HeatmapTemplates {
    /**
     * Custom content of the tooltip.
     * @param {HeatmapTooltipTemplateContext} context - tooltip context.
     */
    tooltip(context: HeatmapTooltipTemplateContext): TemplateRef<HeatmapTooltipTemplateContext>;
}
