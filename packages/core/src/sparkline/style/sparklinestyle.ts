import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/sparkline';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-sparkline p-component', `p-sparkline-${instance.type()}`, { 'p-sparkline-focusable': instance.focusable() }],
    svg: 'p-sparkline-svg',
    range: 'p-sparkline-range',
    area: 'p-sparkline-area',
    line: 'p-sparkline-line',
    bars: 'p-sparkline-bars',
    negativeBars: 'p-sparkline-bars-negative',
    baseline: 'p-sparkline-baseline',
    referenceLine: 'p-sparkline-reference-line',
    marker: ({ kind }) => ['p-sparkline-marker', `p-sparkline-marker-${kind}`],
    activeMarker: 'p-sparkline-active-marker',
    activeBar: ({ negative }) => ['p-sparkline-active-bar', { 'p-sparkline-active-bar-negative': negative }],
    tooltip: 'p-sparkline-tooltip'
};

@Injectable()
export class SparklineStyle extends BaseStyle {
    name = 'sparkline';

    style = style;

    classes = classes;
}

/**
 *
 * Sparkline is a word-sized chart drawn in SVG: a line, an area, bars, wins and losses or a bullet chart, for table cells, cards and KPIs.
 *
 * [Live Demo](https://exhaustive-ui.com/sparkline/)
 *
 * @module sparklinestyle
 *
 */
export enum SparklineClasses {
    /**
     * Class name of the root element
     */
    root = 'p-sparkline',
    /**
     * Class name of the SVG element
     */
    svg = 'p-sparkline-svg',
    /**
     * Class name of the qualitative range bands of a bullet chart
     */
    range = 'p-sparkline-range',
    /**
     * Class name of the area
     */
    area = 'p-sparkline-area',
    /**
     * Class name of the line
     */
    line = 'p-sparkline-line',
    /**
     * Class name of the positive bars
     */
    bars = 'p-sparkline-bars',
    /**
     * Class name of the negative bars
     */
    negativeBars = 'p-sparkline-bars-negative',
    /**
     * Class name of the zero line
     */
    baseline = 'p-sparkline-baseline',
    /**
     * Class name of the reference line
     */
    referenceLine = 'p-sparkline-reference-line',
    /**
     * Class name of the markers
     */
    marker = 'p-sparkline-marker',
    /**
     * Class name of the active point
     */
    activeMarker = 'p-sparkline-active-marker',
    /**
     * Class name of the active bar
     */
    activeBar = 'p-sparkline-active-bar',
    /**
     * Class name of the tooltip
     */
    tooltip = 'p-sparkline-tooltip'
}

export interface SparklineStyle extends BaseStyle {}
