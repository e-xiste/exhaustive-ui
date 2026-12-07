import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/heatmap';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-heatmap p-component', { 'p-heatmap-diverging': instance.scale() === 'diverging' }],
    body: 'p-heatmap-body',
    svg: 'p-heatmap-svg',
    xAxis: 'p-heatmap-x-axis',
    xAxisLabel: 'p-heatmap-axis-label p-heatmap-x-axis-label',
    row: 'p-heatmap-row',
    yAxisLabel: 'p-heatmap-axis-label p-heatmap-y-axis-label',
    cell: ({ cell }) => ['p-heatmap-cell', { 'p-heatmap-cell-empty': cell.value === null }],
    cellRect: 'p-heatmap-cell-rect',
    cellLabel: 'p-heatmap-cell-label',
    tooltip: 'p-heatmap-tooltip',
    legend: 'p-heatmap-legend',
    legendLabel: 'p-heatmap-legend-label',
    legendSwatch: 'p-heatmap-legend-swatch'
};

@Injectable()
export class HeatmapStyle extends BaseStyle {
    name = 'heatmap';

    style = style;

    classes = classes;
}

/**
 *
 * Heatmap shows a value per cell of a matrix of x and y categories with a color scale, drawn in SVG with no dependency.
 *
 * [Live Demo](https://exhaustive-ui.com/heatmap/)
 *
 * @module heatmapstyle
 *
 */
export enum HeatmapClasses {
    /**
     * Class name of the root element
     */
    root = 'p-heatmap',
    /**
     * Class name of the element around the SVG
     */
    body = 'p-heatmap-body',
    /**
     * Class name of the SVG element
     */
    svg = 'p-heatmap-svg',
    /**
     * Class name of the row of the x axis labels
     */
    xAxis = 'p-heatmap-x-axis',
    /**
     * Class name of the labels of both axes
     */
    axisLabel = 'p-heatmap-axis-label',
    /**
     * Class name of the labels of the x axis
     */
    xAxisLabel = 'p-heatmap-x-axis-label',
    /**
     * Class name of the rows
     */
    row = 'p-heatmap-row',
    /**
     * Class name of the labels of the y axis
     */
    yAxisLabel = 'p-heatmap-y-axis-label',
    /**
     * Class name of the cells
     */
    cell = 'p-heatmap-cell',
    /**
     * Class name of the empty cells
     */
    cellEmpty = 'p-heatmap-cell-empty',
    /**
     * Class name of the colored rectangle of the cells
     */
    cellRect = 'p-heatmap-cell-rect',
    /**
     * Class name of the values shown in the cells
     */
    cellLabel = 'p-heatmap-cell-label',
    /**
     * Class name of the tooltip
     */
    tooltip = 'p-heatmap-tooltip',
    /**
     * Class name of the legend
     */
    legend = 'p-heatmap-legend',
    /**
     * Class name of the texts at the ends of the legend
     */
    legendLabel = 'p-heatmap-legend-label',
    /**
     * Class name of the color swatches of the legend
     */
    legendSwatch = 'p-heatmap-legend-swatch'
}

export interface HeatmapStyle extends BaseStyle {}
