import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/barcode';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-barcode p-component', { 'p-barcode-invalid': !!instance.error() }],
    svg: 'p-barcode-svg',
    background: 'p-barcode-background',
    bars: 'p-barcode-bars',
    bearer: 'p-barcode-bearer',
    text: 'p-barcode-text',
    error: 'p-barcode-error',
    errorIcon: 'p-barcode-error-icon',
    errorTitle: 'p-barcode-error-title',
    errorMessage: 'p-barcode-error-message'
};

@Injectable()
export class BarcodeStyle extends BaseStyle {
    name = 'barcode';

    style = style;

    classes = classes;
}

/**
 *
 * Barcode draws a linear barcode as SVG: Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, ITF-14, Interleaved 2 of 5 or Codabar.
 *
 * [Live Demo](https://exhaustive-ui.com/barcode/)
 *
 * @module barcodestyle
 *
 */
export enum BarcodeClasses {
    /**
     * Class name of the root element
     */
    root = 'p-barcode',
    /**
     * Class name of the SVG element
     */
    svg = 'p-barcode-svg',
    /**
     * Class name of the background rectangle
     */
    background = 'p-barcode-background',
    /**
     * Class name of the bars path
     */
    bars = 'p-barcode-bars',
    /**
     * Class name of the bearer bars path
     */
    bearer = 'p-barcode-bearer',
    /**
     * Class name of the human-readable text
     */
    text = 'p-barcode-text',
    /**
     * Class name of the error state
     */
    error = 'p-barcode-error',
    /**
     * Class name of the error icon
     */
    errorIcon = 'p-barcode-error-icon',
    /**
     * Class name of the error title
     */
    errorTitle = 'p-barcode-error-title',
    /**
     * Class name of the error reason
     */
    errorMessage = 'p-barcode-error-message'
}

export interface BarcodeStyle extends BaseStyle {}
