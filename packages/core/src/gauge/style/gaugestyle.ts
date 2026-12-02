import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/gauge';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-gauge p-component',
        `p-gauge-${instance.type()}`,
        {
            [`p-gauge-${instance.orientation()}`]: instance.type() === 'linear',
            'p-gauge-animated': instance.animate()
        }
    ],
    label: 'p-gauge-label',
    body: 'p-gauge-body',
    svg: 'p-gauge-svg',
    track: 'p-gauge-track',
    value: ({ severity }) => ['p-gauge-value', { [`p-gauge-value-${severity}`]: !!severity }],
    ranges: 'p-gauge-ranges',
    range: ({ range }) => ['p-gauge-range', `p-gauge-range-${range.severity}`],
    ticks: 'p-gauge-ticks',
    majorTick: 'p-gauge-tick p-gauge-tick-major',
    minorTick: 'p-gauge-tick p-gauge-tick-minor',
    tickLabel: 'p-gauge-tick-label',
    needle: 'p-gauge-needle',
    needleCap: 'p-gauge-needle-cap',
    pointer: 'p-gauge-pointer',
    valueText: 'p-gauge-value-text',
    rangeLabel: 'p-gauge-range-label',
    center: 'p-gauge-center'
};

@Injectable()
export class GaugeStyle extends BaseStyle {
    name = 'gauge';

    style = style;

    classes = classes;
}

/**
 *
 * Gauge displays a value on a scale, as an arc, a dial with a needle or a linear bar, with colored ranges, ticks and labels.
 *
 * [Live Demo](https://exhaustive-ui.com/gauge/)
 *
 * @module gaugestyle
 *
 */
export enum GaugeClasses {
    /**
     * Class name of the root element
     */
    root = 'p-gauge',
    /**
     * Class name of the visible caption
     */
    label = 'p-gauge-label',
    /**
     * Class name of the element that holds the SVG and the center template
     */
    body = 'p-gauge-body',
    /**
     * Class name of the SVG element
     */
    svg = 'p-gauge-svg',
    /**
     * Class name of the track
     */
    track = 'p-gauge-track',
    /**
     * Class name of the value arc or bar
     */
    value = 'p-gauge-value',
    /**
     * Class name of the group of the ranges
     */
    ranges = 'p-gauge-ranges',
    /**
     * Class name of a range
     */
    range = 'p-gauge-range',
    /**
     * Class name of the group of the ticks
     */
    ticks = 'p-gauge-ticks',
    /**
     * Class name of a major tick
     */
    majorTick = 'p-gauge-tick-major',
    /**
     * Class name of a minor tick
     */
    minorTick = 'p-gauge-tick-minor',
    /**
     * Class name of a label of the scale
     */
    tickLabel = 'p-gauge-tick-label',
    /**
     * Class name of the needle
     */
    needle = 'p-gauge-needle',
    /**
     * Class name of the cap of the needle
     */
    needleCap = 'p-gauge-needle-cap',
    /**
     * Class name of the pointer of a linear gauge
     */
    pointer = 'p-gauge-pointer',
    /**
     * Class name of the value text
     */
    valueText = 'p-gauge-value-text',
    /**
     * Class name of the label of the current range
     */
    rangeLabel = 'p-gauge-range-label',
    /**
     * Class name of the center template container
     */
    center = 'p-gauge-center'
}

export interface GaugeStyle extends BaseStyle {}
