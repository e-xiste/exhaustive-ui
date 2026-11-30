import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/qrcode';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-qrcode p-component', `p-qrcode-${instance.status()}`],
    svg: 'p-qrcode-svg',
    canvas: 'p-qrcode-canvas',
    background: 'p-qrcode-background',
    modules: 'p-qrcode-modules',
    finders: 'p-qrcode-finders',
    image: 'p-qrcode-image',
    icon: 'p-qrcode-icon',
    overlay: 'p-qrcode-overlay',
    statusIcon: 'p-qrcode-status-icon',
    statusText: 'p-qrcode-status-text',
    pcRefreshButton: 'p-qrcode-refresh-button'
};

@Injectable()
export class QRCodeStyle extends BaseStyle {
    name = 'qrcode';

    style = style;

    classes = classes;
}

/**
 *
 * QRCode encodes a text or an URL into a QR code, drawn as SVG or on a canvas, with an optional icon in the center and a status overlay.
 *
 * [Live Demo](https://exhaustive-ui.com/qrcode/)
 *
 * @module qrcodestyle
 *
 */
export enum QRCodeClasses {
    /**
     * Class name of the root element
     */
    root = 'p-qrcode',
    /**
     * Class name of the SVG element
     */
    svg = 'p-qrcode-svg',
    /**
     * Class name of the canvas element
     */
    canvas = 'p-qrcode-canvas',
    /**
     * Class name of the background rectangle
     */
    background = 'p-qrcode-background',
    /**
     * Class name of the data modules path
     */
    modules = 'p-qrcode-modules',
    /**
     * Class name of the finder patterns path
     */
    finders = 'p-qrcode-finders',
    /**
     * Class name of the SVG image of the icon
     */
    image = 'p-qrcode-image',
    /**
     * Class name of the icon template container
     */
    icon = 'p-qrcode-icon',
    /**
     * Class name of the status overlay
     */
    overlay = 'p-qrcode-overlay',
    /**
     * Class name of the status icon
     */
    statusIcon = 'p-qrcode-status-icon',
    /**
     * Class name of the status text
     */
    statusText = 'p-qrcode-status-text',
    /**
     * Class name of the refresh button
     */
    pcRefreshButton = 'p-qrcode-refresh-button'
}

export interface QRCodeStyle extends BaseStyle {}
