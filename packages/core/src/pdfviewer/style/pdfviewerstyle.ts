import { Injectable } from '@angular/core';
import { style as pdfviewer_style } from '@exhaustive-ui/styles/pdfviewer';
import { BaseStyle } from '@exhaustive-ui/core/base';

/**
 * Rules the drawing needs, also in unstyled mode: the canvas, the transparent text layer of pdf.js over it, and the links.
 * The text layer is laid out by pdf.js with the --total-scale-factor, --font-height, --scale-x and --rotate properties.
 */
const css = /*css*/ `
    .p-pdfviewer-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
    }

    .p-pdfviewer-text-layer {
        --scale-round-x: 1px;
        --scale-round-y: 1px;
        --min-font-size: 1;
        --text-scale-factor: calc(var(--total-scale-factor) * var(--min-font-size));
        --min-font-size-inv: calc(1 / var(--min-font-size));
        position: absolute;
        inset: 0;
        overflow: clip;
        line-height: 1;
        text-align: initial;
        letter-spacing: normal;
        word-spacing: normal;
        text-size-adjust: none;
        -webkit-text-size-adjust: none;
        forced-color-adjust: none;
        transform-origin: 0 0;
        caret-color: CanvasText;
        z-index: 0;
        color-scheme: only light;
    }

    .p-pdfviewer-text-layer :is(span, br) {
        position: absolute;
        color: transparent;
        white-space: pre;
        cursor: text;
        transform-origin: 0% 0%;
        user-select: text;
        -webkit-user-select: text;
    }

    .p-pdfviewer-text-layer > :not(.markedContent),
    .p-pdfviewer-text-layer .markedContent span:not(.markedContent) {
        --font-height: 0;
        --scale-x: 1;
        --rotate: 0deg;
        z-index: 1;
        font-size: calc(var(--text-scale-factor) * var(--font-height));
        transform: rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv));
    }

    .p-pdfviewer-text-layer .markedContent {
        display: contents;
    }

    .p-pdfviewer-text-layer ::selection {
        background: color-mix(in srgb, AccentColor, transparent 50%);
        color: transparent;
    }

    .p-pdfviewer-text-layer br::selection {
        background: transparent;
    }

    .p-pdfviewer-text-layer .endOfContent {
        display: block;
        position: absolute;
        inset: 100% 0 0;
        z-index: 0;
        cursor: default;
        user-select: none;
    }

    .p-pdfviewer-text-layer.selecting .endOfContent {
        top: 0;
    }

    .p-pdfviewer-text-layer[data-main-rotation='90'] {
        transform: rotate(90deg) translateY(-100%);
    }

    .p-pdfviewer-text-layer[data-main-rotation='180'] {
        transform: rotate(180deg) translate(-100%, -100%);
    }

    .p-pdfviewer-text-layer[data-main-rotation='270'] {
        transform: rotate(270deg) translateX(-100%);
    }

    .p-pdfviewer-text-layer .p-pdfviewer-highlight {
        position: static;
        margin: -1px;
        padding: 1px;
        color: transparent;
        border-radius: 3px;
    }

    .p-pdfviewer-link-layer {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
    }

    .p-pdfviewer-link {
        position: absolute;
        pointer-events: auto;
    }

    @media (forced-colors: active) {
        .p-pdfviewer-text-layer .p-pdfviewer-highlight {
            outline: 2px solid Highlight;
        }
        .p-pdfviewer-link {
            outline: 1px solid LinkText;
        }
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-pdfviewer p-component',
        {
            'p-pdfviewer-loading': instance.status() === 'loading',
            'p-pdfviewer-ready': instance.status() === 'ready',
            'p-pdfviewer-fullscreen': instance.fullscreen()
        }
    ],
    toolbar: 'p-pdfviewer-toolbar',
    toolbarGroup: ({ end }) => ['p-pdfviewer-toolbar-group', { 'p-pdfviewer-toolbar-group-end': end }],
    toolbarButton: 'p-pdfviewer-toolbar-button',
    toolbarIcon: ({ flip }) => ['p-pdfviewer-toolbar-icon', { 'p-pdfviewer-icon-flip': flip }],
    pageInput: 'p-pdfviewer-page-input',
    pageCount: 'p-pdfviewer-page-count',
    zoomSelect: 'p-pdfviewer-zoom-select',
    search: 'p-pdfviewer-search',
    searchInput: 'p-pdfviewer-search-input',
    matchCount: 'p-pdfviewer-match-count',
    progress: 'p-pdfviewer-progress',
    progressValue: ({ indeterminate }) => ['p-pdfviewer-progress-value', { 'p-pdfviewer-progress-indeterminate': indeterminate }],
    document: 'p-pdfviewer-document',
    page: ({ skeleton }) => ['p-pdfviewer-page', { 'p-pdfviewer-page-skeleton': skeleton }],
    placeholder: 'p-pdfviewer-placeholder',
    message: ({ type }) => `p-pdfviewer-message p-pdfviewer-message-${type}`,
    messageIcon: 'p-pdfviewer-message-icon',
    messageTitle: 'p-pdfviewer-message-title',
    messageText: ({ error }) => ['p-pdfviewer-message-text', { 'p-pdfviewer-message-text-error': error }],
    passwordField: 'p-pdfviewer-password-field',
    passwordLabel: 'p-pdfviewer-password-label',
    passwordInput: 'p-pdfviewer-password-input',
    passwordButton: 'p-pdfviewer-password-button'
};

@Injectable()
export class PdfViewerStyle extends BaseStyle {
    name = 'pdfviewer';

    css = css;

    style = pdfviewer_style;

    classes = classes;
}

/**
 *
 * PdfViewer shows a PDF document with pdf.js: lazily drawn pages with selectable and searchable text, links, zoom, rotation, search, download and full screen.
 *
 * [Live Demo](https://exhaustive-ui.com/pdfviewer/)
 *
 * @module pdfviewerstyle
 *
 */
export enum PdfViewerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-pdfviewer',
    /**
     * Class name of the root element in full screen
     */
    fullscreen = 'p-pdfviewer-fullscreen',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-pdfviewer-toolbar',
    /**
     * Class name of a group of controls of the toolbar
     */
    toolbarGroup = 'p-pdfviewer-toolbar-group',
    /**
     * Class name of a button of the toolbar and of the search bar
     */
    toolbarButton = 'p-pdfviewer-toolbar-button',
    /**
     * Class name of the icon of a button
     */
    toolbarIcon = 'p-pdfviewer-toolbar-icon',
    /**
     * Class name of the page number input
     */
    pageInput = 'p-pdfviewer-page-input',
    /**
     * Class name of the number of pages
     */
    pageCount = 'p-pdfviewer-page-count',
    /**
     * Class name of the zoom select
     */
    zoomSelect = 'p-pdfviewer-zoom-select',
    /**
     * Class name of the search bar
     */
    search = 'p-pdfviewer-search',
    /**
     * Class name of the search input
     */
    searchInput = 'p-pdfviewer-search-input',
    /**
     * Class name of the number of matches
     */
    matchCount = 'p-pdfviewer-match-count',
    /**
     * Class name of the progress bar
     */
    progress = 'p-pdfviewer-progress',
    /**
     * Class name of the scrollable region of the pages
     */
    document = 'p-pdfviewer-document',
    /**
     * Class name of a page
     */
    page = 'p-pdfviewer-page',
    /**
     * Class name of the placeholder of a page while it is drawn
     */
    placeholder = 'p-pdfviewer-placeholder',
    /**
     * Class name of the canvas of a page
     */
    canvas = 'p-pdfviewer-canvas',
    /**
     * Class name of the text layer of a page
     */
    textLayer = 'p-pdfviewer-text-layer',
    /**
     * Class name of the links of a page
     */
    linkLayer = 'p-pdfviewer-link-layer',
    /**
     * Class name of a link of a page
     */
    link = 'p-pdfviewer-link',
    /**
     * Class name of a match of the search
     */
    highlight = 'p-pdfviewer-highlight',
    /**
     * Class name of the current match of the search
     */
    currentHighlight = 'p-pdfviewer-highlight-current',
    /**
     * Class name of the error, empty and password messages
     */
    message = 'p-pdfviewer-message',
    /**
     * Class name of the password input
     */
    passwordInput = 'p-pdfviewer-password-input',
    /**
     * Class name of the button that opens a protected document
     */
    passwordButton = 'p-pdfviewer-password-button'
}

export interface PdfViewerStyle extends BaseStyle {}
