import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link CalendarHeatmap.pt}
 * @group Interface
 */
export interface CalendarHeatmapPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the element around the SVG, measured to fit the width and scrolled when the weeks do not fit.
     */
    body?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the SVG element, with the grid role.
     */
    svg?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the labels of the months.
     */
    monthLabel?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the rows, one per day of the week.
     */
    row?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the labels of the days of the week, the row headers.
     */
    dayLabel?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the days, with the gridcell role.
     */
    day?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the colored square of the days.
     */
    dayRect?: PassThroughOption<SVGRectElement, I>;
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
 * Defines valid pass-through options in CalendarHeatmap component.
 * @see {@link CalendarHeatmapPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type CalendarHeatmapPassThrough<I = unknown> = PassThrough<I, CalendarHeatmapPassThroughOptions<I>>;

/**
 * A date: a `Date`, an ISO 8601 text (`YYYY-MM-DD` is a day of the display zone), a timestamp, or the value type of the DateAdapter (such as a Luxon
 * `DateTime`). It falls on its calendar day in the display zone of the DateAdapter.
 * @group Types
 */
export type CalendarHeatmapDateInput = Date | string | number | unknown;

/**
 * A value on a day. Values on the same day are added up.
 * @group Interface
 */
export interface CalendarHeatmapDatum {
    /**
     * Day of the value.
     */
    date: CalendarHeatmapDateInput;
    /**
     * Value of the day; null or undefined leaves it empty.
     */
    value: number | null | undefined;
}

/**
 * Days of the week that show their label.
 * - `alternate`: every other day, starting with the second one.
 * - `all`: every day.
 * - `none`: no label.
 * @group Types
 */
export type CalendarHeatmapDayLabels = 'alternate' | 'all' | 'none';

/**
 * A day of the calendar.
 * @group Interface
 */
export interface CalendarHeatmapDay {
    /**
     * The day at midnight, as a `Date` whose local fields (getFullYear, getMonth, getDate) show the day of the display zone of the DateAdapter.
     */
    date: Date;
    /**
     * The day at midnight in the display zone, as the DateAdapter writes it: a `Date` with the default adapter, an ISO 8601 text in UTC with the Luxon
     * adapter.
     */
    dateValue: unknown;
    /**
     * The day as `YYYY-MM-DD`.
     */
    key: string;
    /**
     * Value of the day, null when it has none.
     */
    value: number | null;
    /**
     * Value formatted with `valueFormatter` or the locale, or the empty text.
     */
    formattedValue: string;
    /**
     * Day formatted with `dateFormat` and the locale.
     */
    formattedDate: string;
    /**
     * Level of the color scale, from 0; -1 for a day without value.
     */
    level: number;
    /**
     * Index of the week, the column.
     */
    week: number;
    /**
     * Index of the row, from the first day of the week.
     */
    row: number;
}

/**
 * Custom day click event.
 * @see {@link CalendarHeatmap.dayClick}
 * @group Events
 */
export interface CalendarHeatmapDayClickEvent {
    /**
     * Browser event: a click, or the Enter or Space key.
     */
    originalEvent: Event;
    /**
     * The day.
     */
    day: CalendarHeatmapDay;
}

/**
 * Texts of CalendarHeatmap. `{name}` placeholders are replaced by the values.
 * @group Interface
 */
export interface CalendarHeatmapLabels {
    /**
     * Accessible name of a day and text of the default tooltip, from `{date}` and `{value}`.
     * @defaultValue '{date}: {value}'
     */
    day: string;
    /**
     * Value of a day without data.
     * @defaultValue 'no data'
     */
    empty: string;
    /**
     * Summary of the calendar, from `{count}`, the number of days, `{start}` and `{end}`. An ICU message: `{count, plural, one {...} other {...}}` chooses the form for the count, `#` is the count.
     * @defaultValue '{count, plural, one {# day} other {# days}} from {start} to {end}'
     */
    summary: string;
    /**
     * Part of the summary with the number of days that have a value, `{count}`, and their `{total}`. Accepts an ICU plural message on `count`.
     * @defaultValue '{count} with data, total {total}'
     */
    active: string;
    /**
     * Part of the summary with the highest value, `{value}`, and its `{date}`.
     * @defaultValue 'highest {value} on {date}'
     */
    highest: string;
    /**
     * Part of the summary that explains the scale, from `{steps}`, the number of colors. An ICU message: `{steps, plural, one {...} other {...}}` chooses the form for the number, `#` is the number.
     * @defaultValue '{steps, plural, one {# color level} other {# color levels}}, darker for higher values'
     */
    scale: string;
    /**
     * Text before the swatches of the legend.
     * @defaultValue 'Less'
     */
    less: string;
    /**
     * Text after the swatches of the legend.
     * @defaultValue 'More'
     */
    more: string;
}

/**
 * Context of the tooltip template.
 * @group Interface
 */
export interface CalendarHeatmapTooltipTemplateContext {
    /**
     * The hovered or focused day.
     */
    $implicit: CalendarHeatmapDay;
    /**
     * The hovered or focused day.
     */
    day: CalendarHeatmapDay;
}

/**
 * Defines valid templates in CalendarHeatmap.
 * @group Templates
 */
export interface CalendarHeatmapTemplates {
    /**
     * Custom content of the tooltip.
     * @param {CalendarHeatmapTooltipTemplateContext} context - tooltip context.
     */
    tooltip(context: CalendarHeatmapTooltipTemplateContext): TemplateRef<CalendarHeatmapTooltipTemplateContext>;
}
