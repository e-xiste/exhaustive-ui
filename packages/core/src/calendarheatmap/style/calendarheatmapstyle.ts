import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/calendarheatmap';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: 'p-calendarheatmap p-component',
    body: 'p-calendarheatmap-body',
    svg: 'p-calendarheatmap-svg',
    monthLabel: 'p-calendarheatmap-axis-label p-calendarheatmap-month-label',
    row: 'p-calendarheatmap-row',
    dayLabel: 'p-calendarheatmap-axis-label p-calendarheatmap-day-label',
    day: ({ day }) => ['p-calendarheatmap-day', { 'p-calendarheatmap-day-empty': day.value === null }],
    dayRect: 'p-calendarheatmap-day-rect',
    tooltip: 'p-calendarheatmap-tooltip',
    legend: 'p-calendarheatmap-legend',
    legendLabel: 'p-calendarheatmap-legend-label',
    legendSwatch: 'p-calendarheatmap-legend-swatch'
};

@Injectable()
export class CalendarHeatmapStyle extends BaseStyle {
    name = 'calendarheatmap';

    style = style;

    classes = classes;
}

/**
 *
 * CalendarHeatmap shows a value per day over a year or a range of dates, in columns of weeks, with a color scale drawn in SVG.
 *
 * [Live Demo](https://exhaustive-ui.com/calendarheatmap/)
 *
 * @module calendarheatmapstyle
 *
 */
export enum CalendarHeatmapClasses {
    /**
     * Class name of the root element
     */
    root = 'p-calendarheatmap',
    /**
     * Class name of the element around the SVG
     */
    body = 'p-calendarheatmap-body',
    /**
     * Class name of the SVG element
     */
    svg = 'p-calendarheatmap-svg',
    /**
     * Class name of the month and day labels
     */
    axisLabel = 'p-calendarheatmap-axis-label',
    /**
     * Class name of the month labels
     */
    monthLabel = 'p-calendarheatmap-month-label',
    /**
     * Class name of the rows, one per day of the week
     */
    row = 'p-calendarheatmap-row',
    /**
     * Class name of the day of the week labels
     */
    dayLabel = 'p-calendarheatmap-day-label',
    /**
     * Class name of the days
     */
    day = 'p-calendarheatmap-day',
    /**
     * Class name of the days without value
     */
    dayEmpty = 'p-calendarheatmap-day-empty',
    /**
     * Class name of the colored square of the days
     */
    dayRect = 'p-calendarheatmap-day-rect',
    /**
     * Class name of the tooltip
     */
    tooltip = 'p-calendarheatmap-tooltip',
    /**
     * Class name of the legend
     */
    legend = 'p-calendarheatmap-legend',
    /**
     * Class name of the texts at the ends of the legend
     */
    legendLabel = 'p-calendarheatmap-legend-label',
    /**
     * Class name of the color swatches of the legend
     */
    legendSwatch = 'p-calendarheatmap-legend-swatch'
}

export interface CalendarHeatmapStyle extends BaseStyle {}
