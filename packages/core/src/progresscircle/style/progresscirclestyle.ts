import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/progresscircle';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-progresscircle p-component',
        {
            'p-progresscircle-determinate': instance.mode() !== 'indeterminate',
            'p-progresscircle-indeterminate': instance.mode() === 'indeterminate',
            'p-progresscircle-segmented': instance.segmented(),
            'p-progresscircle-sm': instance.size() === 'small',
            'p-progresscircle-lg': instance.size() === 'large',
            [`p-progresscircle-${instance.severity()}`]: !!instance.severity()
        }
    ],
    svg: 'p-progresscircle-svg',
    track: 'p-progresscircle-track',
    indicator: 'p-progresscircle-indicator',
    label: 'p-progresscircle-label'
};

@Injectable()
export class ProgressCircleStyle extends BaseStyle {
    name = 'progresscircle';

    style = style;

    classes = classes;
}

/**
 *
 * ProgressCircle shows the progress of a task as a ring that fills up, with the value or any content in its center.
 *
 * [Live Demo](https://exhaustive-ui.com/progresscircle/)
 *
 * @module progresscirclestyle
 *
 */
export enum ProgressCircleClasses {
    /**
     * Class name of the root element
     */
    root = 'p-progresscircle',
    /**
     * Class name of the SVG element
     */
    svg = 'p-progresscircle-svg',
    /**
     * Class name of the track
     */
    track = 'p-progresscircle-track',
    /**
     * Class name of the indicator
     */
    indicator = 'p-progresscircle-indicator',
    /**
     * Class name of the label in the center
     */
    label = 'p-progresscircle-label'
}

export interface ProgressCircleStyle extends BaseStyle {}
