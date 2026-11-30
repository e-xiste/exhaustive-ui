import { Injectable } from '@angular/core';
import { style as imagecropper_style } from '@exhaustive-ui/styles/imagecropper';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-imagecropper p-component',
        {
            'p-imagecropper-round': instance.cropShape() === 'round',
            'p-imagecropper-free': instance.isFree(),
            'p-imagecropper-disabled': instance.disabled(),
            'p-imagecropper-dragging': instance.dragging(),
            'p-imagecropper-loaded': instance.status() === 'loaded'
        }
    ],
    viewport: 'p-imagecropper-viewport',
    image: ({ instance }) => ['p-imagecropper-image', { 'p-imagecropper-image-animated': instance.animating() }],
    cropArea: 'p-imagecropper-crop-area',
    grid: 'p-imagecropper-grid',
    gridLine: 'p-imagecropper-grid-line',
    handle: 'p-imagecropper-handle',
    loading: 'p-imagecropper-message p-imagecropper-loading',
    loadingIcon: 'p-imagecropper-loading-icon',
    error: 'p-imagecropper-message p-imagecropper-error',
    errorIcon: 'p-imagecropper-error-icon',
    empty: 'p-imagecropper-message p-imagecropper-empty'
};

@Injectable()
export class ImageCropperStyle extends BaseStyle {
    name = 'imagecropper';

    style = imagecropper_style;

    classes = classes;
}

/**
 *
 * ImageCropper crops an image with a fixed crop area over an image that moves, zooms and rotates underneath.
 *
 * [Live Demo](https://exhaustive-ui.com/imagecropper/)
 *
 * @module imagecropperstyle
 *
 */
export enum ImageCropperClasses {
    /**
     * Class name of the root element
     */
    root = 'p-imagecropper',
    /**
     * Class name of the viewport that clips the image
     */
    viewport = 'p-imagecropper-viewport',
    /**
     * Class name of the image
     */
    image = 'p-imagecropper-image',
    /**
     * Class name of the crop area
     */
    cropArea = 'p-imagecropper-crop-area',
    /**
     * Class name of the rule of thirds grid
     */
    grid = 'p-imagecropper-grid',
    /**
     * Class name of a grid line
     */
    gridLine = 'p-imagecropper-grid-line',
    /**
     * Class name of a resize handle
     */
    handle = 'p-imagecropper-handle',
    /**
     * Class name of the loading message
     */
    loading = 'p-imagecropper-loading',
    /**
     * Class name of the loading icon
     */
    loadingIcon = 'p-imagecropper-loading-icon',
    /**
     * Class name of the error message
     */
    error = 'p-imagecropper-error',
    /**
     * Class name of the error icon
     */
    errorIcon = 'p-imagecropper-error-icon',
    /**
     * Class name of the message shown without an image
     */
    empty = 'p-imagecropper-empty'
}

export interface ImageCropperStyle extends BaseStyle {}
