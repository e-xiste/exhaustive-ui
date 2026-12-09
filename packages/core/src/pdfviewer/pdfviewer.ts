import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    inject,
    InjectionToken,
    input,
    makeEnvironmentProviders,
    model,
    NgModule,
    numberAttribute,
    output,
    Provider,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation,
    EnvironmentProviders
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import type {
    PdfViewerDocumentInfo,
    PdfViewerError,
    PdfViewerErrorTemplateContext,
    PdfViewerErrorType,
    PdfViewerLabels,
    PdfViewerLoadEvent,
    PdfViewerOptions,
    PdfViewerPageChangeEvent,
    PdfViewerPassThrough,
    PdfViewerPasswordEvent,
    PdfViewerProgressEvent,
    PdfViewerRotation,
    PdfViewerSearchEvent,
    PdfViewerSource,
    PdfViewerStatus,
    PdfViewerToolbarItem,
    PdfViewerToolbarTemplateContext,
    PdfViewerZoom
} from '@exhaustive-ui/core/types/pdfviewer';
import { uuid } from '@exhaustive-ui/utils';
import { PdfViewerStyle } from './style/pdfviewerstyle';

/**
 * Default texts of PdfViewer.
 * @group Constants
 */
export const PDFVIEWER_DEFAULT_LABELS: PdfViewerLabels = {
    document: 'PDF document',
    page: 'Page {0} of {1}',
    toolbar: 'Document tools',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    pageInput: 'Page',
    pageCount: 'of {0}',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    zoom: 'Zoom',
    zoomAuto: 'Automatic',
    zoomPageFit: 'Page fit',
    zoomPageWidth: 'Page width',
    fitWidth: 'Fit to width',
    rotate: 'Rotate clockwise',
    search: 'Search',
    searchInput: 'Search in document',
    previousMatch: 'Previous match',
    nextMatch: 'Next match',
    closeSearch: 'Close search',
    matchCount: '{0} of {1}',
    noMatches: 'No results found',
    matchesAnnouncement: '{count, plural, one {# match} other {# matches}}',
    download: 'Download',
    fullscreen: 'Full screen',
    exitFullscreen: 'Exit full screen',
    loading: 'Loading document',
    loaded: '{count, plural, one {Document loaded, # page} other {Document loaded, # pages}}',
    pageAnnouncement: 'Page {0} of {1}',
    zoomAnnouncement: 'Zoom {0}%',
    passwordTitle: 'This document is protected',
    passwordPrompt: 'Enter the password to open it.',
    passwordInput: 'Password',
    passwordSubmit: 'Open',
    passwordIncorrect: 'Incorrect password, try again.',
    errorTitle: 'The document could not be opened',
    errorLibrary: 'The PDF reader could not be loaded.',
    errorInvalid: 'The file is not a valid PDF document.',
    errorMissing: 'The document was not found.',
    errorNetwork: 'The document could not be downloaded.',
    errorUnknown: 'An error occurred while opening the document.',
    empty: 'No document'
};

/**
 * Options of the PdfViewer components, set with providePdfViewer.
 * @group Constants
 */
export const PDFVIEWER_OPTIONS = new InjectionToken<PdfViewerOptions>('PDFVIEWER_OPTIONS');

/**
 * Sets the options of the PdfViewer components of an application or of a route, such as the URL of the pdf.js worker. Nothing is needed by
 * default: `npm install pdfjs-dist` is enough, and the documents are then read in the main thread.
 * @param options Options of the viewers.
 * @group Functions
 */
export function providePdfViewer(options: PdfViewerOptions): EnvironmentProviders {
    return makeEnvironmentProviders([{ provide: PDFVIEWER_OPTIONS, useValue: options } as Provider]);
}

/** The toolbar items shown by default. */
const DEFAULT_TOOLBAR: PdfViewerToolbarItem[] = ['pages', 'zoom', 'rotate', 'search', 'download', 'fullscreen'];

/** CSS pixels per PDF point: a zoom of 1 shows the page at its printed size. */
const PDF_TO_CSS = 96 / 72;

/** The zoom factors of the zoom in and zoom out buttons. */
const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];

/** The zoom factors of the zoom select. */
const ZOOM_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

/** Largest canvas drawn for a page, in device pixels: beyond, the page is drawn at a lower density. */
const MAX_CANVAS_PIXELS = 4096 * 4096;

/** Pages kept drawn: the farthest ones from the current page are dropped beyond. */
const MAX_DRAWN_PAGES = 12;

/** Pages whose size is read at once in the background. */
const SIZE_BATCH = 20;

/** Paths of the round icons of @exhaustive-ui/icons, drawn on a 24×24 grid. */
const ICONS = {
    previous: 'm15 18-6-6 6-6',
    next: 'm9 6 6 6-6 6',
    up: 'm6 15 6-6 6 6',
    down: 'm6 9 6 6 6-6',
    zoomIn: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-1.75 4.75L20 20M10.5 8v5M8 10.5h5',
    zoomOut: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-1.75 4.75L20 20M8 10.5h5',
    search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-1.75 4.75L20 20',
    fitWidth: 'M3 12h18M7.5 16.5 3 12l4.5-4.5m9 0L21 12l-4.5 4.5',
    rotate: 'M13.94 19.24A7.5 7.5 0 1 1 19.5 12m1.16-4.35L19.5 12l-4.35-1.16',
    download: 'M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 4v11m-4.5-4.5L12 15l4.5-4.5',
    fullscreen: 'M4 9V6a2 2 0 0 1 2-2h3m6 0h3a2 2 0 0 1 2 2v3M9 20H6a2 2 0 0 1-2-2v-3m16 0v3a2 2 0 0 1-2 2h-3',
    exitFullscreen: 'M9 4v3a2 2 0 0 1-2 2H4m16 0h-3a2 2 0 0 1-2-2V4M4 15h3a2 2 0 0 1 2 2v3m6 0v-3a2 2 0 0 1 2-2h3',
    close: 'm6 6 12 12m0-12L6 18',
    lock: 'M7 10.5h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zm1 0v-3a4 4 0 0 1 8 0v3m-4 3.75v2.5',
    error: 'M4.42 16.77a2 2 0 0 0 1.74 2.98h11.68a2 2 0 0 0 1.74-2.98L13.74 6.36a2 2 0 0 0-3.48 0ZM12 9.5v4m0 3.5h.01',
    file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zm0 0v4a1 1 0 0 0 1 1h4'
};

const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.split(`{${index}}`).join(String(value)), text);

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** A character in lower case and without accent when asked, when this keeps one character: the offsets of a normalized text match the original. */
function normalizeChar(char: string, lower: boolean, stripAccents: boolean): string {
    let result = char;
    if (stripAccents) {
        const base = char.normalize('NFD').replace(/\p{M}/gu, '');
        if (base.length === 1) result = base;
    }
    if (lower) {
        const lowered = result.toLowerCase();
        if (lowered.length === 1) result = lowered;
    }
    return result;
}

function normalizeText(text: string, lower: boolean, stripAccents: boolean): string {
    if (!lower && !stripAccents) return text;
    let result = '';
    for (let index = 0; index < text.length; index++) {
        result += normalizeChar(text[index], lower, stripAccents);
    }
    return result;
}

/**
 * A text in lower case and without accents, of the same length, as compared by the search.
 * @param text The text.
 * @param diacritics Whether to keep the accents.
 * @group Functions
 */
export function pdfViewerNormalize(text: string, diacritics = false): string {
    return normalizeText(text, true, !diacritics);
}

/**
 * A match of a search in the text items of a page: from an offset in an item to an offset in another one, the end excluded.
 * @group Interface
 */
export interface PdfViewerTextMatch {
    startItem: number;
    startOffset: number;
    endItem: number;
    endOffset: number;
}

/**
 * Finds a text in the text items of a page, joined one after the other with a space at the end of the lines, ignoring the case and the accents
 * unless asked.
 * @param items The texts of the items of the page.
 * @param query The searched text.
 * @param caseSensitive Whether the case must match.
 * @param diacritics Whether the accents must match.
 * @param lineEnds Whether each item ends a line.
 * @group Functions
 */
export function pdfViewerFindMatches(items: string[], query: string, caseSensitive = false, diacritics = false, lineEnds?: boolean[]): PdfViewerTextMatch[] {
    if (!query || !items.length) return [];
    const starts: number[] = [];
    let text = '';
    items.forEach((item, index) => {
        starts.push(text.length);
        text += item;
        if (lineEnds?.[index] && !/\s$/.test(item)) text += ' ';
    });
    const haystack = normalizeText(text, !caseSensitive, !diacritics);
    const needle = normalizeText(query, !caseSensitive, !diacritics);
    const locate = (offset: number, end: boolean) => {
        // the item that holds the offset; an end offset at the start of an item belongs to the previous one
        let low = 0;
        let high = starts.length - 1;
        while (low < high) {
            const middle = (low + high + 1) >> 1;
            if (end ? starts[middle] < offset : starts[middle] <= offset) low = middle;
            else high = middle - 1;
        }
        return { item: low, offset: Math.min(offset - starts[low], items[low].length) };
    };
    const matches: PdfViewerTextMatch[] = [];
    let from = 0;
    while (needle) {
        const index = haystack.indexOf(needle, from);
        if (index < 0) break;
        const start = locate(index, false);
        const end = locate(index + needle.length, true);
        matches.push({ startItem: start.item, startOffset: start.offset, endItem: end.item, endOffset: end.offset });
        from = index + needle.length;
    }
    return matches;
}

/** pdf.js, loaded once by loader. */
const libraries = new Map<() => Promise<unknown>, Promise<any>>();

const defaultLoader = () => import('pdfjs-dist');

/** Loads pdf.js once. */
function loadPdfJs(options: PdfViewerOptions | null): Promise<any> {
    const loader = options?.loader ?? defaultLoader;
    let library = libraries.get(loader);
    if (!library) {
        library = (async () => {
            const module: any = await loader();
            const pdfjs = module?.getDocument ? module : module?.default;
            if (!pdfjs?.getDocument) {
                throw new Error('The loader did not return pdf.js.');
            }
            return pdfjs;
        })();
        libraries.set(loader, library);
        library.catch(() => libraries.delete(loader));
    }
    return library;
}

/** The worker URLs that could not start a worker. */
const failedWorkers = new Set<string>();

/** How long a worker may take to start, in milliseconds. */
const WORKER_TIMEOUT = 30000;

/**
 * Starts a module worker and waits for its first message, sent by pdf.js once it is ready. Null when the worker fails: the script is missing or
 * the Content Security Policy refuses it.
 */
function openWorker(url: string): Promise<Worker | null> {
    return new Promise((resolve) => {
        let worker: Worker;
        try {
            worker = new Worker(url, { type: 'module' });
        } catch {
            resolve(null);
            return;
        }
        const finish = (ok: boolean) => {
            clearTimeout(timer);
            worker.removeEventListener('message', onMessage);
            worker.removeEventListener('error', onError);
            if (!ok) worker.terminate();
            resolve(ok ? worker : null);
        };
        const onMessage = () => finish(true);
        const onError = (event: Event) => {
            // keep the error of the worker out of the page
            event.preventDefault();
            finish(false);
        };
        const timer = setTimeout(() => finish(false), WORKER_TIMEOUT);
        worker.addEventListener('message', onMessage);
        worker.addEventListener('error', onError);
    });
}

/**
 * Reads the documents in the main thread, without worker: the code of the pdf.js worker is loaded as a lazy chunk of the application.
 *
 * This is the default, because no bundler can make a worker from a library without configuration: the Angular application builder puts the helpers
 * shared by its chunks in the main bundle, so a worker started from one of its chunks would run the whole application. The workerSrc option starts a
 * real worker from the worker file of pdf.js, copied with the assets of the application.
 */
async function useMainThread(): Promise<void> {
    const scope = globalThis as any;
    if (!scope.pdfjsWorker?.WorkerMessageHandler) {
        scope.pdfjsWorker = await import('pdfjs-dist/build/pdf.worker.min.mjs');
    }
}

/** The text items of a page. */
interface PageText {
    strings: string[];
    lineEnds: boolean[];
}

/** What is drawn of a page. */
interface PageState {
    proxy?: any;
    /** Scale and rotation of the drawing, undefined when the page is not drawn. */
    key?: string;
    renderTask?: any;
    textLayer?: any;
    canvas?: HTMLCanvasElement;
    textDiv?: HTMLElement;
    linkDiv?: HTMLElement;
    /** Text items with a highlighted match. */
    highlighted?: number[];
}

/** Size of a page in PDF points, and its own rotation. */
interface PageSize {
    width: number;
    height: number;
    rotate: number;
}

/** A page of the document, as laid out. */
export interface PdfViewerPageLayout {
    key: string;
    number: number;
    /** Width in CSS pixels. */
    width: number;
    /** Height in CSS pixels. */
    height: number;
}

/**
 * PdfViewer shows a PDF document in the page with pdf.js: lazily drawn pages with selectable and searchable text, links, zoom, rotation, search,
 * download and full screen, with an accessible toolbar and keyboard support. pdfjs-dist, an Apache-2.0 optional peer dependency, is loaded in the
 * browser only when a viewer is shown.
 * @group Components
 */
@Component({
    selector: 'p-pdf-viewer, p-pdfviewer',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        @if (toolbar()) {
            <div #toolbarElement [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="labelOf('toolbar')" [attr.aria-controls]="documentId" (keydown)="onToolbarKeydown($event)" (focusin)="onToolbarFocusin($event)" [pBind]="ptm('toolbar')">
                @if (toolbarTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: toolbarContext()" />
                } @else {
                    @if (toolbarStartTemplate(); as template) {
                        <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')"><ng-container *ngTemplateOutlet="template; context: toolbarContext()" /></div>
                    }
                    @if (hasItem('pages')) {
                        <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                            <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('previousPage')" [attr.aria-disabled]="!canGoPrevious() || null" (click)="previousPage()" [pBind]="ptm('toolbarButton')">
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.previous, flip: true }" />
                            </button>
                            <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('nextPage')" [attr.aria-disabled]="!canGoNext() || null" (click)="nextPage()" [pBind]="ptm('toolbarButton')">
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.next, flip: true }" />
                            </button>
                            <input
                                type="text"
                                inputmode="numeric"
                                autocomplete="off"
                                [class]="cx('pageInput')"
                                [value]="pageInputValue()"
                                [attr.aria-label]="labelOf('pageInput')"
                                [attr.aria-describedby]="countId"
                                [disabled]="!ready()"
                                [attr.size]="pageInputSize()"
                                (keydown)="onPageInputKeydown($event)"
                                (change)="commitPageInput($event)"
                                (blur)="commitPageInput($event)"
                                [pBind]="ptm('pageInput')"
                            />
                            <span [attr.id]="countId" [class]="cx('pageCount')" [pBind]="ptm('pageCount')">{{ pageCountText() }}</span>
                        </div>
                    }
                    @if (hasItem('zoom')) {
                        <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                            <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('zoomOut')" [attr.aria-disabled]="!canZoomOut() || null" (click)="zoomOut()" [pBind]="ptm('toolbarButton')">
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.zoomOut }" />
                            </button>
                            <select [class]="cx('zoomSelect')" [attr.aria-label]="labelOf('zoom')" [disabled]="!ready()" (change)="onZoomSelect($event)" [pBind]="ptm('zoomSelect')">
                                @for (option of zoomOptions(); track option.value) {
                                    <option [value]="option.value" [selected]="option.selected">{{ option.label }}</option>
                                }
                            </select>
                            <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('zoomIn')" [attr.aria-disabled]="!canZoomIn() || null" (click)="zoomIn()" [pBind]="ptm('toolbarButton')">
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.zoomIn }" />
                            </button>
                            <button
                                type="button"
                                [class]="cx('toolbarButton')"
                                [attr.aria-label]="labelOf('fitWidth')"
                                [attr.aria-pressed]="zoom() === 'page-width'"
                                [attr.aria-disabled]="!ready() || null"
                                (click)="fitWidth()"
                                [pBind]="ptm('toolbarButton')"
                            >
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.fitWidth }" />
                            </button>
                        </div>
                    }
                    <div [class]="cx('toolbarGroup', { end: true })" [pBind]="ptm('toolbarGroup')">
                        @if (hasItem('rotate')) {
                            <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('rotate')" [attr.aria-disabled]="!ready() || null" (click)="rotate()" [pBind]="ptm('toolbarButton')">
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.rotate }" />
                            </button>
                        }
                        @if (hasItem('search')) {
                            <button
                                #searchToggle
                                type="button"
                                [class]="cx('toolbarButton')"
                                [attr.aria-label]="labelOf('search')"
                                [attr.aria-expanded]="searchOpen()"
                                [attr.aria-controls]="searchOpen() ? searchId : null"
                                [attr.aria-keyshortcuts]="'Control+F Meta+F'"
                                [attr.aria-disabled]="!ready() || null"
                                (click)="toggleSearch()"
                                [pBind]="ptm('toolbarButton')"
                            >
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.search }" />
                            </button>
                        }
                        @if (hasItem('download')) {
                            <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('download')" [attr.aria-disabled]="!ready() || null" (click)="download()" [pBind]="ptm('toolbarButton')">
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.download }" />
                            </button>
                        }
                        @if (hasItem('fullscreen') && fullscreenSupported()) {
                            <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf(fullscreen() ? 'exitFullscreen' : 'fullscreen')" (click)="toggleFullscreen()" [pBind]="ptm('toolbarButton')">
                                <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: fullscreen() ? icons.exitFullscreen : icons.fullscreen }" />
                            </button>
                        }
                        @if (toolbarEndTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: toolbarContext()" />
                        }
                    </div>
                }
            </div>
        }
        @if (searchOpen()) {
            <div [attr.id]="searchId" [class]="cx('search')" role="search" [pBind]="ptm('search')">
                <input
                    #searchInput
                    type="search"
                    [class]="cx('searchInput')"
                    [value]="searchText()"
                    [attr.placeholder]="labelOf('searchInput')"
                    [attr.aria-label]="labelOf('searchInput')"
                    [attr.aria-controls]="documentId"
                    [attr.aria-describedby]="searchText() ? matchCountId : null"
                    autocomplete="off"
                    spellcheck="false"
                    (input)="onSearchInput($event)"
                    (keydown)="onSearchKeydown($event)"
                    [pBind]="ptm('searchInput')"
                />
                @if (searchText()) {
                    <span [attr.id]="matchCountId" [class]="cx('matchCount')" [pBind]="ptm('matchCount')">{{ matchCountText() }}</span>
                }
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('previousMatch')" [attr.aria-disabled]="!matchTotal() || null" (click)="findPrevious()" [pBind]="ptm('toolbarButton')">
                    <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.up }" />
                </button>
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('nextMatch')" [attr.aria-disabled]="!matchTotal() || null" (click)="findNext()" [pBind]="ptm('toolbarButton')">
                    <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.down }" />
                </button>
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="labelOf('closeSearch')" (click)="closeSearch()" [pBind]="ptm('toolbarButton')">
                    <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.close }" />
                </button>
            </div>
        }
        @if (status() === 'loading') {
            <div
                [class]="cx('progress')"
                role="progressbar"
                [attr.aria-label]="labelOf('loading')"
                aria-valuemin="0"
                aria-valuemax="100"
                [attr.aria-valuenow]="progressPercent()"
                [style.--p-pdfviewer-progress]="progressPercent() === null ? null : progressPercent() + '%'"
                [pBind]="ptm('progress')"
            >
                <div [class]="cx('progressValue', { indeterminate: progressPercent() === null })"></div>
            </div>
        }
        <div
            #documentElement
            [attr.id]="documentId"
            [class]="cx('document')"
            role="document"
            tabindex="0"
            [attr.aria-label]="ariaLabelledBy() ? null : ariaLabel() || labelOf('document')"
            [attr.aria-labelledby]="ariaLabelledBy() || null"
            [attr.aria-busy]="status() === 'loading' || null"
            (scroll)="onScroll()"
            [pBind]="ptm('document')"
        >
            @switch (status()) {
                @case ('ready') {
                    @for (item of pages(); track item.key) {
                        <div
                            [class]="cx('page')"
                            role="group"
                            [attr.aria-label]="pageLabel(item.number)"
                            [attr.data-p-page]="item.number"
                            [style.width.px]="item.width"
                            [style.height.px]="item.height"
                            style="position: relative"
                            [style.--total-scale-factor]="cssScale()"
                            [pBind]="ptm('page')"
                        >
                            @if (!drawn().has(item.number)) {
                                <div [class]="cx('placeholder')" aria-hidden="true" [pBind]="ptm('placeholder')"></div>
                            }
                        </div>
                    }
                }
                @case ('loading') {
                    <div [class]="cx('page', { skeleton: true })" aria-hidden="true">
                        <div [class]="cx('placeholder')" [pBind]="ptm('placeholder')"></div>
                    </div>
                    <span class="p-hidden-accessible">{{ labelOf('loading') }}</span>
                }
                @case ('password') {
                    <form [class]="cx('message', { type: 'password' })" (submit)="onPasswordSubmit($event)" [pBind]="ptm('message')">
                        <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.lock, message: true }" />
                        <div [attr.id]="passwordTitleId" [class]="cx('messageTitle')">{{ labelOf('passwordTitle') }}</div>
                        <p [attr.id]="passwordHintId" [class]="cx('messageText', { error: passwordReason() === 'incorrect' })" [attr.role]="passwordReason() === 'incorrect' ? 'alert' : null">
                            {{ passwordReason() === 'incorrect' ? labelOf('passwordIncorrect') : labelOf('passwordPrompt') }}
                        </p>
                        <div [class]="cx('passwordField')">
                            <label [attr.for]="passwordInputId" [class]="cx('passwordLabel')">{{ labelOf('passwordInput') }}</label>
                            <input
                                #passwordInput
                                type="password"
                                autocomplete="off"
                                [attr.id]="passwordInputId"
                                [class]="cx('passwordInput')"
                                [attr.aria-describedby]="passwordHintId"
                                [attr.aria-invalid]="passwordReason() === 'incorrect' || null"
                                [pBind]="ptm('passwordInput')"
                            />
                            <button type="submit" [class]="cx('passwordButton')" [pBind]="ptm('passwordButton')">{{ labelOf('passwordSubmit') }}</button>
                        </div>
                    </form>
                }
                @case ('error') {
                    @if (errorTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template; context: { $implicit: error(), error: error() }" />
                    } @else {
                        <div [class]="cx('message', { type: 'error' })" role="alert" [pBind]="ptm('message')">
                            <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.error, message: true }" />
                            <div [class]="cx('messageTitle')">{{ labelOf('errorTitle') }}</div>
                            <p [class]="cx('messageText')">{{ errorText() }}</p>
                        </div>
                    }
                }
                @default {
                    <div [class]="cx('message', { type: 'empty' })" [pBind]="ptm('message')">
                        <ng-container *ngTemplateOutlet="iconTemplate; context: { $implicit: icons.file, message: true }" />
                        <p [class]="cx('messageText')">{{ labelOf('empty') }}</p>
                    </div>
                }
            }
        </div>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>

        <ng-template #iconTemplate let-path let-flip="flip" let-message="message">
            <svg [class]="cx(message ? 'messageIcon' : 'toolbarIcon', { flip })" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path [attr.d]="path" />
            </svg>
        </ng-template>
    `,
    providers: [PdfViewerStyle, { provide: PARENT_INSTANCE, useExisting: PdfViewer }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '(keydown)': 'onKeydown($event)'
    },
    hostDirectives: [Bind]
})
export class PdfViewer extends BaseComponent<PdfViewerPassThrough> {
    componentName = 'PdfViewer';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(PdfViewerStyle);

    private readonly options = inject(PDFVIEWER_OPTIONS, { optional: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        effect(() => {
            const src = this.src();
            this.documentOptions();
            untracked(() => this.load(src));
        });

        // a password given after the prompt is shown
        effect(() => {
            const password = this.password();
            untracked(() => {
                if (password && this.status() === 'password' && this.passwordCallback) {
                    this.submitPassword(password);
                }
            });
        });

        // page set from outside: scroll to it
        effect(() => {
            const page = this.page();
            const numPages = this.numPages();
            untracked(() => {
                if (this.status() !== 'ready' || !numPages) return;
                const clamped = clamp(Math.round(Number(page) || 1), 1, numPages);
                if (clamped !== page) {
                    this.page.set(clamped);
                    return;
                }
                if (clamped !== this.scrollPage) {
                    this.afterRender(() => this.scrollToPage(clamped));
                }
            });
        });

        // the layout changes with the zoom and the rotation: keep the same place in view, then draw again
        effect(() => {
            this.scale();
            this.rotation();
            this.pages();
            untracked(() => {
                if (this.status() !== 'ready') return;
                this.afterRender(() => {
                    this.restoreAnchor();
                    this.scheduleRender();
                });
            });
        });

        effect(() => {
            this.visible();
            untracked(() => this.scheduleRender());
        });

        // highlights follow the search
        effect(() => {
            this.matchCounts();
            this.currentMatch();
            untracked(() => {
                for (const number of this.drawn()) this.applyHighlights(number);
            });
        });

        afterRenderEffect(() => {
            this.status();
            this.page();
            this.numPages();
            this.scale();
            this.searchOpen();
            this.fullscreenSupported();
            this.syncRoving();
        });

        afterNextRender(() => {
            const element = this.documentElement()?.nativeElement;
            const view = this.document.defaultView as any;
            if (element && view?.ResizeObserver) {
                const observer: ResizeObserver = new view.ResizeObserver(() => this.measure());
                observer.observe(element);
                this.resizeObserver = observer;
            }
            this.measure();
            const doc = this.document as any;
            this.fullscreenSupported.set(!!doc.fullscreenEnabled && typeof this.el.nativeElement.requestFullscreen === 'function');
            this.fullscreenListener = () => this.fullscreen.set(doc.fullscreenElement === this.el.nativeElement);
            doc.addEventListener('fullscreenchange', this.fullscreenListener);
        });
    }

    onDestroy() {
        this.destroyed = true;
        this.closeDocument();
        this.pdfWorker?.destroy();
        this.pdfWorker = null;
        this.workerPort?.terminate();
        this.workerPort = null;
        this.resizeObserver?.disconnect();
        this.intersectionObserver?.disconnect();
        if (this.fullscreenListener) this.document.removeEventListener('fullscreenchange', this.fullscreenListener);
        clearTimeout(this.announceTimer);
        clearTimeout(this.searchTimer);
        clearTimeout(this.pageAnnounceTimer);
        if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
        if (this.downloadUrl) URL.revokeObjectURL(this.downloadUrl);
    }

    /******************** Inputs ********************/

    /**
     * The PDF document: the URL of a file, its bytes as an Uint8Array or an ArrayBuffer, or a Blob such as a File picked by the user. The bytes are copied:
     * the given array can be reused.
     * @group Props
     */
    readonly src = input<PdfViewerSource | null | undefined>();
    /**
     * The current page, from 1. Two-way bindable: it follows the scroll.
     * @group Props
     */
    readonly page = model<number>(1);
    /**
     * The zoom: a factor, 1 being the printed size of the page, or `auto` (the width of the page, up to its printed size), `page-width` or `page-fit`.
     * Two-way bindable: the toolbar and the keyboard change it.
     * @group Props
     */
    readonly zoom = model<PdfViewerZoom>('auto');
    /**
     * Rotation of the pages, clockwise, in degrees. Two-way bindable: the rotate button changes it.
     * @group Props
     */
    readonly rotation = model<PdfViewerRotation>(0);
    /**
     * Password of a protected document. Without it, or when it is wrong, the viewer asks for the password.
     * @group Props
     */
    readonly password = input<string | null | undefined>();
    /**
     * Whether the toolbar is shown.
     * @group Props
     */
    readonly toolbar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * The controls of the toolbar.
     * @group Props
     */
    readonly toolbarItems = input<PdfViewerToolbarItem[]>(DEFAULT_TOOLBAR);
    /**
     * Whether the text of the pages can be selected, searched and read by screen readers.
     * @group Props
     */
    readonly textLayer = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the links of the pages can be followed: links to a page of the document, and to websites in a new tab.
     * @group Props
     */
    readonly links = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Smallest zoom factor.
     * @group Props
     */
    readonly minZoom = input<number, unknown>(0.25, { transform: (value: unknown) => numberAttribute(value, 0.25) });
    /**
     * Largest zoom factor.
     * @group Props
     */
    readonly maxZoom = input<number, unknown>(5, { transform: (value: unknown) => numberAttribute(value, 5) });
    /**
     * Whether the search matches the case.
     * @group Props
     */
    readonly caseSensitive = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the search matches the accents: by default, `e` finds `é`.
     * @group Props
     */
    readonly matchDiacritics = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Name of the downloaded file. By default, the name of the File, or the end of the URL.
     * @group Props
     */
    readonly fileName = input<string | null | undefined>();
    /**
     * Options of the document passed to the getDocument function of pdf.js, such as `withCredentials` or `httpHeaders`. They extend the documentOptions of
     * providePdfViewer.
     * @group Props
     */
    readonly documentOptions = input<Record<string, unknown> | null | undefined>();
    /**
     * Accessible name of the scrollable element that holds the pages, instead of the document label.
     * @group Props
     */
    readonly ariaLabel = input<string | null | undefined>();
    /**
     * Identifier of the element that names the document region.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | null | undefined>();
    /**
     * Texts of the viewer, merged with the default ones.
     * @group Props
     */
    readonly labels = input<Partial<PdfViewerLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the document is loaded.
     * @param {PdfViewerLoadEvent} event - Custom load event.
     * @group Emits
     */
    readonly onLoad = output<PdfViewerLoadEvent>();
    /**
     * Callback to invoke when the document can not be opened.
     * @param {PdfViewerError} event - Custom error event.
     * @group Emits
     */
    readonly onError = output<PdfViewerError>();
    /**
     * Callback to invoke when the current page changes.
     * @param {PdfViewerPageChangeEvent} event - Custom page change event.
     * @group Emits
     */
    readonly onPageChange = output<PdfViewerPageChangeEvent>();
    /**
     * Callback to invoke when the document asks for a password, or the password is wrong.
     * @param {PdfViewerPasswordEvent} event - Custom password event.
     * @group Emits
     */
    readonly onPassword = output<PdfViewerPasswordEvent>();
    /**
     * Callback to invoke while the document is downloaded.
     * @param {PdfViewerProgressEvent} event - Custom progress event.
     * @group Emits
     */
    readonly onProgress = output<PdfViewerProgressEvent>();
    /**
     * Callback to invoke when a search ends or moves to another match.
     * @param {PdfViewerSearchEvent} event - Custom search event.
     * @group Emits
     */
    readonly onSearch = output<PdfViewerSearchEvent>();

    /******************** Templates ********************/

    /**
     * Custom template of the whole toolbar.
     * @group Templates
     */
    readonly toolbarTemplate = contentChild<TemplateRef<PdfViewerToolbarTemplateContext>>('toolbar', { descendants: false });
    /**
     * Custom content at the start of the toolbar.
     * @group Templates
     */
    readonly toolbarStartTemplate = contentChild<TemplateRef<PdfViewerToolbarTemplateContext>>('toolbarstart', { descendants: false });
    /**
     * Custom content at the end of the toolbar.
     * @group Templates
     */
    readonly toolbarEndTemplate = contentChild<TemplateRef<PdfViewerToolbarTemplateContext>>('toolbarend', { descendants: false });
    /**
     * Custom template of the error message.
     * @group Templates
     */
    readonly errorTemplate = contentChild<TemplateRef<PdfViewerErrorTemplateContext>>('error', { descendants: false });

    readonly toolbarElement = viewChild<ElementRef<HTMLElement>>('toolbarElement');

    readonly documentElement = viewChild<ElementRef<HTMLElement>>('documentElement');

    readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

    readonly searchToggle = viewChild<ElementRef<HTMLButtonElement>>('searchToggle');

    readonly passwordInput = viewChild<ElementRef<HTMLInputElement>>('passwordInput');

    /******************** State ********************/

    readonly icons = ICONS;

    readonly documentId = uuid('pn_id_');

    readonly countId = `${this.documentId}_count`;

    readonly searchId = `${this.documentId}_search`;

    readonly matchCountId = `${this.documentId}_matches`;

    readonly passwordInputId = `${this.documentId}_password`;

    readonly passwordTitleId = `${this.documentId}_password_title`;

    readonly passwordHintId = `${this.documentId}_password_hint`;

    /** State of the viewer. */
    readonly status = signal<PdfViewerStatus>('empty');

    /** Number of pages, 0 until the document is loaded. */
    readonly numPages = signal(0);

    /** The error, when the document could not be opened. */
    readonly error = signal<PdfViewerError | null>(null);

    /** Why the password is asked. */
    readonly passwordReason = signal<'required' | 'incorrect' | null>(null);

    readonly progress = signal<PdfViewerProgressEvent | null>(null);

    readonly searchOpen = signal(false);

    /** The text of the search input. */
    readonly searchText = signal('');

    /** The searched text, once the typing settles. */
    readonly query = signal('');

    /** Number of matches of each page, null without search. */
    readonly matchCounts = signal<number[] | null>(null);

    /** Index of the current match in the document, -1 without match. */
    readonly currentMatch = signal(-1);

    readonly fullscreen = signal(false);

    readonly fullscreenSupported = signal(false);

    readonly announcement = signal('');

    /** Pages whose drawing is shown. */
    readonly drawn = signal<ReadonlySet<number>>(new Set());

    /** Pages in or near the visible part of the document. */
    readonly visible = signal<ReadonlySet<number>>(new Set());

    /** Sizes of the pages in PDF points; the sizes not read yet are the size of the first page. */
    readonly pageSizes = signal<PageSize[]>([]);

    /** Size of the document region, without its padding. */
    readonly viewportSize = signal({ width: 0, height: 0 });

    readonly ready = computed(() => this.status() === 'ready');

    /**
     * Texts of the component: the labels input, then the `pdfViewer` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<PdfViewerLabels>('pdfViewer', PDFVIEWER_DEFAULT_LABELS, this.labels);

    /** Locale of the plural rules of the announcements. */
    private readonly locale = injectLocale();

    /** The zoom factor shown, 1 being the printed size. */
    readonly scale = computed(() => {
        const zoom = this.zoom();
        const min = this.minZoom();
        const max = Math.max(this.maxZoom(), min);
        if (typeof zoom === 'number' || (typeof zoom === 'string' && (zoom as string).trim() !== '' && !isNaN(Number(zoom)))) {
            return clamp(Number(zoom) || 1, min, max);
        }
        const sizes = this.pageSizes();
        const { width, height } = this.viewportSize();
        if (!sizes.length || !width) return 1;
        const rotation = this.rotation();
        let widest = 0;
        let tallest = 0;
        for (const size of sizes) {
            const [w, h] = this.rotated(size, rotation);
            widest = Math.max(widest, w);
            tallest = Math.max(tallest, h);
        }
        const widthScale = width / (widest * PDF_TO_CSS);
        const heightScale = height ? height / (tallest * PDF_TO_CSS) : widthScale;
        const fit = zoom === 'page-fit' ? Math.min(widthScale, heightScale) : zoom === 'page-width' ? widthScale : Math.min(1, widthScale);
        return clamp(Math.floor(fit * 1000) / 1000, Math.min(min, 0.1), max);
    });

    /** Scale of the pages in CSS pixels per PDF point. */
    readonly cssScale = computed(() => this.scale() * PDF_TO_CSS);

    /** The pages as laid out. */
    readonly pages = computed<PdfViewerPageLayout[]>(() => {
        const sizes = this.pageSizes();
        const scale = this.cssScale();
        const rotation = this.rotation();
        const serial = this.documentSerial();
        return sizes.map((size, index) => {
            const [width, height] = this.rotated(size, rotation);
            return { key: `${serial}-${index}`, number: index + 1, width: Math.floor(width * scale), height: Math.floor(height * scale) };
        });
    });

    readonly zoomOptions = computed(() => {
        const zoom = this.zoom();
        const scale = this.scale();
        const fit = typeof zoom === 'string' && isNaN(Number(zoom));
        const options = [
            { value: 'auto', label: this.labelOf('zoomAuto'), selected: zoom === 'auto' },
            { value: 'page-fit', label: this.labelOf('zoomPageFit'), selected: zoom === 'page-fit' },
            { value: 'page-width', label: this.labelOf('zoomPageWidth'), selected: zoom === 'page-width' }
        ];
        const values = ZOOM_OPTIONS.filter((value) => value >= this.minZoom() && value <= this.maxZoom());
        if (!fit && !values.some((value) => Math.abs(value - scale) < 0.001)) {
            values.push(scale);
            values.sort((a, b) => a - b);
        }
        for (const value of values) {
            options.push({ value: String(value), label: `${Math.round(value * 100)}%`, selected: !fit && Math.abs(value - scale) < 0.001 });
        }
        return options;
    });

    readonly pageInputValue = computed(() => (this.ready() ? String(this.page()) : ''));

    readonly pageInputSize = computed(() => Math.max(2, String(this.numPages()).length));

    readonly pageCountText = computed(() => format(this.labelOf('pageCount'), this.numPages() || '–'));

    readonly canGoPrevious = computed(() => this.ready() && this.page() > 1);

    readonly canGoNext = computed(() => this.ready() && this.page() < this.numPages());

    readonly canZoomIn = computed(() => this.ready() && this.scale() < this.maxZoom() - 0.001);

    readonly canZoomOut = computed(() => this.ready() && this.scale() > this.minZoom() + 0.001);

    readonly matchTotal = computed(() => (this.matchCounts() ?? []).reduce((sum, count) => sum + count, 0));

    readonly matchCountText = computed(() => {
        const counts = this.matchCounts();
        if (!counts) return '';
        const total = this.matchTotal();
        return total ? format(this.labelOf('matchCount'), this.currentMatch() + 1, total) : this.labelOf('noMatches');
    });

    readonly progressPercent = computed(() => {
        const progress = this.progress();
        return progress && progress.total > 0 ? Math.min(100, Math.round((progress.loaded / progress.total) * 100)) : null;
    });

    readonly errorText = computed(() => {
        const error = this.error();
        if (!error) return '';
        const key = ({ library: 'errorLibrary', invalid: 'errorInvalid', missing: 'errorMissing', network: 'errorNetwork' } as Record<string, keyof PdfViewerLabels>)[error.type] ?? 'errorUnknown';
        return this.labelOf(key);
    });

    readonly toolbarContext = computed<PdfViewerToolbarTemplateContext>(() => ({ $implicit: this, page: this.page(), numPages: this.numPages(), scale: this.scale(), ready: this.ready() }));

    readonly dataP = computed(() => this.cn({ [this.status()]: true, fullscreen: this.fullscreen() }));

    /** Counts the documents, to give new keys to the pages of each one. */
    private readonly documentSerial = signal(0);

    private pdfjs: any = null;

    private pdfDocument: any = null;

    private pdfWorker: any = null;

    private workerPort: Worker | null = null;

    private loadingTask: any = null;

    private loadSerial = 0;

    private searchSerial = 0;

    private passwordCallback: ((password: string) => void) | null = null;

    private pageStates = new Map<number, PageState>();

    /** Text items of the pages, for the search. */
    private texts = new Map<number, Promise<PageText>>();

    /** Text items of the pages already read. */
    private textCache = new Map<number, PageText>();

    private rendering = false;

    private renderScheduled = false;

    /** The page found from the scroll position. */
    private scrollPage = 1;

    /** The place in view: a page and the part of it above the top of the region. */
    private anchor = { page: 1, fraction: 0 };

    /** A match to scroll to once its page is drawn. */
    private pendingMatch = -1;

    private resizeObserver: ResizeObserver | null = null;

    private intersectionObserver: IntersectionObserver | null = null;

    private fullscreenListener: (() => void) | null = null;

    private scrollFrame = 0;

    private announceTimer?: ReturnType<typeof setTimeout>;

    private pageAnnounceTimer?: ReturnType<typeof setTimeout>;

    private searchTimer?: ReturnType<typeof setTimeout>;

    private announceToggle = false;

    private destroyed = false;

    private downloadUrl: string | null = null;

    /** The toolbar item in the tab sequence. */
    private rovingItem: HTMLElement | null = null;

    /******************** Public methods ********************/

    /**
     * Shows a page.
     * @param page The page, from 1.
     * @group Method
     */
    goToPage(page: number) {
        if (!this.ready()) return;
        const target = clamp(Math.round(page), 1, this.numPages());
        this.scrollToPage(target);
        this.setPage(target);
    }

    /**
     * Shows the previous page.
     * @group Method
     */
    previousPage() {
        if (this.canGoPrevious()) this.goToPage(this.page() - 1);
    }

    /**
     * Shows the next page.
     * @group Method
     */
    nextPage() {
        if (this.canGoNext()) this.goToPage(this.page() + 1);
    }

    /**
     * Zooms in to the next step.
     * @group Method
     */
    zoomIn() {
        if (!this.canZoomIn()) return;
        const scale = this.scale();
        this.setZoom(ZOOM_STEPS.find((step) => step > scale + 0.001) ?? this.maxZoom());
    }

    /**
     * Zooms out to the previous step.
     * @group Method
     */
    zoomOut() {
        if (!this.canZoomOut()) return;
        const scale = this.scale();
        this.setZoom([...ZOOM_STEPS].reverse().find((step) => step < scale - 0.001) ?? this.minZoom());
    }

    /**
     * Fits the width of the pages in the viewer.
     * @group Method
     */
    fitWidth() {
        if (this.ready()) this.setZoom('page-width');
    }

    /**
     * Rotates the pages by a quarter turn.
     * @param counterclockwise Whether to turn counterclockwise.
     * @group Method
     */
    rotate(counterclockwise = false) {
        if (!this.ready()) return;
        this.rotation.set((((Number(this.rotation()) || 0) + (counterclockwise ? 270 : 90)) % 360) as PdfViewerRotation);
    }

    /**
     * Opens the search bar and focuses its input.
     * @group Method
     */
    openSearch() {
        if (!this.ready()) return;
        this.searchOpen.set(true);
        this.afterRender(() => {
            const input = this.searchInput()?.nativeElement;
            input?.focus();
            input?.select();
        });
    }

    /**
     * Closes the search bar and removes the highlights.
     * @group Method
     */
    closeSearch() {
        const hadFocus = this.searchHasFocus();
        this.searchOpen.set(false);
        this.searchText.set('');
        this.search('');
        if (hadFocus) {
            this.afterRender(() => (this.searchToggle()?.nativeElement ?? this.documentElement()?.nativeElement)?.focus());
        }
    }

    toggleSearch() {
        if (this.searchOpen()) this.closeSearch();
        else this.openSearch();
    }

    /**
     * Searches a text in the document, highlights the matches and shows the first one from the current page.
     * @param query The text to find, empty to clear the search.
     * @group Method
     */
    async search(query: string) {
        clearTimeout(this.searchTimer);
        const serial = ++this.searchSerial;
        this.query.set(query);
        if (!query.trim() || !this.pdfDocument) {
            this.matchCounts.set(query.trim() && this.ready() ? [] : null);
            this.currentMatch.set(-1);
            return;
        }
        const doc = this.pdfDocument;
        const counts: number[] = [];
        for (let number = 1; number <= this.numPages(); number++) {
            const items = await this.textOf(number);
            if (serial !== this.searchSerial || doc !== this.pdfDocument) return;
            counts.push(this.findIn(items, query).length);
        }
        const total = counts.reduce((sum, count) => sum + count, 0);
        // the first match from the current page
        let first = -1;
        let index = 0;
        for (let number = 1; number <= counts.length; number++) {
            if (counts[number - 1] && number >= this.page() && first < 0) first = index;
            index += counts[number - 1];
        }
        if (first < 0 && total) first = 0;
        this.matchCounts.set(counts);
        this.currentMatch.set(first);
        this.announce(total ? formatMessage(this.labelOf('matchesAnnouncement'), { 0: total, count: total }, this.locale()) : this.labelOf('noMatches'));
        this.onSearch.emit({ query, total, current: first });
        if (first >= 0) this.revealMatch(first);
    }

    /**
     * Shows the next match of the search.
     * @group Method
     */
    findNext() {
        this.moveMatch(1);
    }

    /**
     * Shows the previous match of the search.
     * @group Method
     */
    findPrevious() {
        this.moveMatch(-1);
    }

    /**
     * Downloads the document.
     * @group Method
     */
    async download() {
        const doc = this.pdfDocument;
        if (!this.ready() || !doc) return;
        const data = await doc.getData();
        if (this.destroyed) return;
        if (this.downloadUrl) URL.revokeObjectURL(this.downloadUrl);
        this.downloadUrl = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
        const link = this.document.createElement('a');
        link.href = this.downloadUrl;
        link.download = this.downloadName();
        link.rel = 'noopener';
        link.style.display = 'none';
        this.document.body.appendChild(link);
        link.click();
        link.remove();
    }

    /**
     * Shows the viewer in full screen, or leaves full screen.
     * @group Method
     */
    async toggleFullscreen() {
        const doc = this.document as any;
        try {
            if (doc.fullscreenElement === this.el.nativeElement) await doc.exitFullscreen();
            else await this.el.nativeElement.requestFullscreen();
        } catch {
            // refused by the browser
        }
    }

    /**
     * Loads the document again.
     * @group Method
     */
    reload() {
        this.load(this.src());
    }

    /**
     * Opens a protected document with a password.
     * @param password The password.
     * @group Method
     */
    submitPassword(password: string) {
        const callback = this.passwordCallback;
        if (!callback) return;
        this.passwordCallback = null;
        this.status.set('loading');
        callback(password);
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof PdfViewerLabels): string {
        return this.mergedLabels()[key];
    }

    hasItem(item: PdfViewerToolbarItem): boolean {
        return (this.toolbarItems() ?? DEFAULT_TOOLBAR).includes(item);
    }

    pageLabel(number: number): string {
        return format(this.labelOf('page'), number, this.numPages());
    }

    /******************** Events ********************/

    onKeydown(event: KeyboardEvent) {
        if (event.defaultPrevented) return;
        const target = event.target as HTMLElement;
        const mod = event.ctrlKey || event.metaKey;
        const key = event.key;
        if (mod && !event.altKey && !event.shiftKey && key.toLowerCase() === 'f') {
            if (this.hasItem('search') && this.ready()) {
                event.preventDefault();
                this.openSearch();
            }
            return;
        }
        if (!this.ready() || event.altKey) return;
        const editable = !!target.closest?.('input, select, textarea, [contenteditable="true"]');
        if (mod) {
            if (key === '+' || key === '=') {
                event.preventDefault();
                this.zoomIn();
            } else if (key === '-') {
                event.preventDefault();
                this.zoomOut();
            } else if (key === '0') {
                event.preventDefault();
                this.setZoom('auto');
            }
            return;
        }
        if (editable) return;
        const inToolbar = !!this.toolbarElement()?.nativeElement.contains(target);
        switch (key) {
            case 'PageDown':
                event.preventDefault();
                this.nextPage();
                break;
            case 'PageUp':
                event.preventDefault();
                this.previousPage();
                break;
            case 'Home':
                if (inToolbar) return;
                event.preventDefault();
                this.goToPage(1);
                break;
            case 'End':
                if (inToolbar) return;
                event.preventDefault();
                this.goToPage(this.numPages());
                break;
            case '+':
            case '=':
                event.preventDefault();
                this.zoomIn();
                break;
            case '-':
                event.preventDefault();
                this.zoomOut();
                break;
        }
    }

    onToolbarKeydown(event: KeyboardEvent) {
        const target = event.target as HTMLElement;
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || target.closest('input, select, textarea')) return;
        const items = this.toolbarItemElements();
        const current = items.indexOf(target);
        if (current < 0) return;
        const rtl = this.isRtl();
        let next = current;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = items.length - 1;
        else next = current + ((event.key === 'ArrowRight') !== rtl ? 1 : -1);
        event.preventDefault();
        event.stopPropagation();
        const item = items[(next + items.length) % items.length];
        this.rovingItem = item;
        this.syncRoving();
        item.focus();
    }

    onToolbarFocusin(event: FocusEvent) {
        const target = event.target as HTMLElement;
        if (this.toolbarItemElements().includes(target)) {
            this.rovingItem = target;
            this.syncRoving();
        }
    }

    onPageInputKeydown(event: KeyboardEvent) {
        const input = event.target as HTMLInputElement;
        if (event.key === 'Enter') {
            event.preventDefault();
            this.commitPageInput(event);
        } else if (event.key === 'Escape') {
            input.value = String(this.page());
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            if (event.key === 'ArrowUp') this.previousPage();
            else this.nextPage();
            input.value = String(this.page());
        }
    }

    commitPageInput(event: Event) {
        const input = event.target as HTMLInputElement;
        const value = parseInt(input.value, 10);
        if (!isNaN(value) && this.ready()) {
            this.goToPage(value);
        }
        input.value = String(this.page());
    }

    onZoomSelect(event: Event) {
        const value = (event.target as HTMLSelectElement).value;
        this.setZoom(isNaN(Number(value)) ? (value as PdfViewerZoom) : Number(value));
    }

    onSearchInput(event: Event) {
        const value = (event.target as HTMLInputElement).value;
        this.searchText.set(value);
        clearTimeout(this.searchTimer);
        this.searchTimer = setTimeout(() => this.search(value), 250);
    }

    onSearchKeydown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
            const text = this.searchText();
            if (text !== this.query()) {
                this.search(text);
            } else if (event.shiftKey) {
                this.findPrevious();
            } else {
                this.findNext();
            }
        } else if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.closeSearch();
        }
    }

    onPasswordSubmit(event: Event) {
        event.preventDefault();
        const value = this.passwordInput()?.nativeElement.value ?? '';
        this.submitPassword(value);
    }

    onScroll() {
        if (this.scrollFrame || !isPlatformBrowser(this.platformId)) return;
        this.scrollFrame = requestAnimationFrame(() => {
            this.scrollFrame = 0;
            this.trackScroll();
        });
    }

    /******************** Loading ********************/

    private async load(src: PdfViewerSource | null | undefined) {
        const serial = ++this.loadSerial;
        this.closeDocument();
        this.error.set(null);
        this.progress.set(null);
        this.passwordReason.set(null);
        this.numPages.set(0);
        this.pageSizes.set([]);
        const empty = src == null || src === '' || (typeof src === 'string' && !src.trim());
        this.status.set(empty ? 'empty' : 'loading');
        if (empty || !isPlatformBrowser(this.platformId)) return;

        let pdfjs: any;
        try {
            pdfjs = await loadPdfJs(this.options);
        } catch (error: any) {
            if (serial !== this.loadSerial) return;
            console.error(`PdfViewer could not load pdf.js. Install its optional peer dependency, Apache-2.0 licensed: npm install pdfjs-dist (${error?.message ?? error})`);
            this.fail({ type: 'library', message: `pdfjs-dist could not be loaded: ${error?.message ?? error}`, error });
            return;
        }
        if (serial !== this.loadSerial) return;
        this.pdfjs = pdfjs;
        let worker: any = null;
        try {
            worker = await this.ensureWorker(pdfjs);
        } catch (error: any) {
            if (serial !== this.loadSerial) return;
            this.fail({ type: 'library', message: `The pdf.js worker could not be loaded: ${error?.message ?? error}`, error });
            return;
        }
        if (serial !== this.loadSerial || this.destroyed) return;

        const params: Record<string, unknown> = {
            isEvalSupported: false,
            verbosity: pdfjs.VerbosityLevel?.ERRORS ?? 0,
            cMapPacked: true,
            ...(this.options?.cMapUrl ? { cMapUrl: this.options.cMapUrl } : {}),
            ...(this.options?.standardFontDataUrl ? { standardFontDataUrl: this.options.standardFontDataUrl } : {}),
            ...(this.options?.wasmUrl ? { wasmUrl: this.options.wasmUrl } : {}),
            ...(this.options?.documentOptions ?? {}),
            ...(this.documentOptions() ?? {})
        };
        if (worker) params['worker'] = worker;
        const password = this.password();
        if (password) params['password'] = password;
        try {
            if (typeof src === 'string' || src instanceof URL) {
                params['url'] = String(src);
            } else if (src instanceof ArrayBuffer) {
                params['data'] = new Uint8Array(src.slice(0));
            } else if (ArrayBuffer.isView(src)) {
                params['data'] = new Uint8Array(src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength) as ArrayBuffer);
            } else if (typeof Blob !== 'undefined' && src instanceof Blob) {
                params['data'] = new Uint8Array(await src.arrayBuffer());
            } else {
                throw new Error('Unsupported source.');
            }
        } catch (error: any) {
            if (serial === this.loadSerial) this.fail({ type: 'invalid', message: error?.message ?? String(error), error });
            return;
        }
        if (serial !== this.loadSerial) return;

        const task = pdfjs.getDocument(params);
        this.loadingTask = task;
        task.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
            if (serial !== this.loadSerial) return;
            const event = { loaded, total: total || 0 };
            this.progress.set(event);
            this.onProgress.emit(event);
        };
        task.onPassword = (callback: (password: string) => void, reason: number) => {
            if (serial !== this.loadSerial) return;
            const incorrect = reason === (pdfjs.PasswordResponses?.INCORRECT_PASSWORD ?? 2);
            const hadFocus = this.el.nativeElement.contains(this.document.activeElement);
            this.passwordCallback = callback;
            this.passwordReason.set(incorrect ? 'incorrect' : 'required');
            this.status.set('password');
            this.onPassword.emit({ reason: incorrect ? 'incorrect' : 'required' });
            if (hadFocus || incorrect) {
                this.afterRender(() => this.passwordInput()?.nativeElement.focus());
            }
        };

        let doc: any;
        try {
            doc = await task.promise;
        } catch (error: any) {
            if (serial !== this.loadSerial || this.destroyed) return;
            this.fail(this.toError(error));
            return;
        }
        if (serial !== this.loadSerial || this.destroyed) {
            task.destroy();
            return;
        }
        this.pdfDocument = doc;
        let first: any;
        try {
            first = await doc.getPage(1);
        } catch (error: any) {
            if (serial === this.loadSerial) this.fail(this.toError(error));
            return;
        }
        if (serial !== this.loadSerial) return;
        const firstSize = this.sizeOf(first);
        this.stateOf(1).proxy = first;
        const numPages = doc.numPages;
        this.pageSizes.set(Array.from({ length: numPages }, () => firstSize));
        this.documentSerial.update((value) => value + 1);
        const page = clamp(Math.round(Number(this.page()) || 1), 1, numPages);
        this.scrollPage = page === 1 ? 1 : 0;
        this.anchor = { page, fraction: 0 };
        this.numPages.set(numPages);
        this.passwordReason.set(null);
        this.status.set('ready');
        if (page !== this.page()) this.page.set(page);
        this.afterRender(() => {
            this.observePages();
            this.scrollToPage(page);
        });
        this.announce(formatMessage(this.labelOf('loaded'), { 0: numPages, count: numPages }, this.locale()));
        this.readSizes(doc, serial);
        if (this.query()) this.search(this.query());

        let info: PdfViewerDocumentInfo = {};
        try {
            const metadata = await doc.getMetadata();
            info = this.infoOf(metadata?.info ?? {});
        } catch {
            // the information is optional
        }
        if (serial !== this.loadSerial) return;
        this.onLoad.emit({ numPages, info, fingerprint: doc.fingerprints?.[0] ?? null });
    }

    /** Reads the size of every page in the background, by batches. */
    private async readSizes(doc: any, serial: number) {
        const numPages = doc.numPages;
        for (let start = 2; start <= numPages; start += SIZE_BATCH) {
            const numbers = Array.from({ length: Math.min(SIZE_BATCH, numPages - start + 1) }, (_, index) => start + index);
            let proxies: any[];
            try {
                proxies = await Promise.all(numbers.map((number) => (this.pageStates.get(number)?.proxy ? Promise.resolve(this.pageStates.get(number)!.proxy) : doc.getPage(number))));
            } catch {
                return;
            }
            if (serial !== this.loadSerial || this.destroyed) return;
            const sizes = [...this.pageSizes()];
            let changed = false;
            proxies.forEach((proxy, index) => {
                const size = this.sizeOf(proxy);
                const current = sizes[numbers[index] - 1];
                if (!current || current.width !== size.width || current.height !== size.height || current.rotate !== size.rotate) {
                    sizes[numbers[index] - 1] = size;
                    changed = true;
                }
            });
            if (changed) this.pageSizes.set(sizes);
        }
    }

    /**
     * The worker of this viewer, started from the workerSrc option, kept for its next documents and terminated with it. Null when the documents are
     * read in the main thread, or when the application set up the worker of pdf.js itself.
     */
    private async ensureWorker(pdfjs: any): Promise<any> {
        if (this.pdfWorker && !this.pdfWorker.destroyed) return this.pdfWorker;
        const url = this.options?.workerSrc;
        if (url && typeof Worker !== 'undefined' && !failedWorkers.has(url)) {
            const port = await openWorker(url);
            if (port && this.destroyed) {
                port.terminate();
                return null;
            }
            if (port) {
                this.workerPort = port;
                this.pdfWorker = pdfjs.PDFWorker.create({ port, verbosity: pdfjs.VerbosityLevel?.ERRORS ?? 0 });
                return this.pdfWorker;
            }
            failedWorkers.add(url);
            console.warn(`PdfViewer could not start the pdf.js worker from ${url}: the documents are read in the main thread.`);
        }
        const globalOptions = pdfjs.GlobalWorkerOptions;
        // the application set up the worker of pdf.js itself
        if (!url && (globalOptions?.workerSrc || globalOptions?.workerPort)) return null;
        await useMainThread();
        return null;
    }

    private fail(error: PdfViewerError) {
        this.closeDocument();
        this.error.set(error);
        this.status.set('error');
        this.onError.emit(error);
    }

    private toError(error: any): PdfViewerError {
        const name = error?.name ?? '';
        const message = error?.message ?? String(error);
        const status = typeof error?.status === 'number' && error.status > 0 ? error.status : undefined;
        let type: PdfViewerErrorType = 'unknown';
        if (name === 'InvalidPDFException' || name === 'FormatError') type = 'invalid';
        else if (name === 'MissingPDFException' || (name === 'ResponseException' && (error?.missing || status === 404))) type = 'missing';
        else if (name === 'ResponseException' || name === 'UnexpectedResponseException' || /fetch|network/i.test(message)) type = 'network';
        return { type, message, ...(status ? { status } : {}), error };
    }

    private infoOf(info: any): PdfViewerDocumentInfo {
        const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value : undefined);
        const date = (value: unknown) => {
            if (typeof value !== 'string' || !value) return undefined;
            try {
                return this.pdfjs?.PDFDateString?.toDateObject(value) ?? undefined;
            } catch {
                return undefined;
            }
        };
        const result: PdfViewerDocumentInfo = {
            title: text(info.Title),
            author: text(info.Author),
            subject: text(info.Subject),
            keywords: text(info.Keywords),
            creator: text(info.Creator),
            producer: text(info.Producer),
            creationDate: date(info.CreationDate),
            modificationDate: date(info.ModDate),
            pdfVersion: text(info.PDFFormatVersion)
        };
        Object.keys(result).forEach((key) => result[key as keyof PdfViewerDocumentInfo] === undefined && delete result[key as keyof PdfViewerDocumentInfo]);
        return result;
    }

    /** Stops the drawings and frees the document and its worker. */
    private closeDocument() {
        this.searchSerial++;
        for (const state of this.pageStates.values()) {
            this.clearPage(state);
        }
        this.pageStates.clear();
        this.texts.clear();
        this.textCache.clear();
        this.drawn.set(new Set());
        this.visible.set(new Set());
        this.intersectionObserver?.disconnect();
        this.intersectionObserver = null;
        this.passwordCallback = null;
        this.matchCounts.set(null);
        this.currentMatch.set(-1);
        this.pendingMatch = -1;
        const task = this.loadingTask;
        this.loadingTask = null;
        this.pdfDocument = null;
        task?.destroy().catch(() => {});
    }

    /******************** Layout ********************/

    private rotated(size: PageSize, rotation: number): [number, number] {
        const total = (size.rotate + rotation) % 180;
        return total ? [size.height, size.width] : [size.width, size.height];
    }

    private sizeOf(page: any): PageSize {
        const [x0, y0, x1, y1] = page.view;
        const userUnit = page.userUnit || 1;
        return { width: Math.abs(x1 - x0) * userUnit, height: Math.abs(y1 - y0) * userUnit, rotate: ((page.rotate % 360) + 360) % 360 };
    }

    private measure() {
        const element = this.documentElement()?.nativeElement;
        const view = this.document.defaultView;
        if (!element || !view) return;
        const style = view.getComputedStyle(element);
        const width = element.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
        const height = element.clientHeight - (parseFloat(style.paddingTop) || 0) - (parseFloat(style.paddingBottom) || 0);
        const current = this.viewportSize();
        if (Math.abs(current.width - width) > 0.5 || Math.abs(current.height - height) > 0.5) {
            this.viewportSize.set({ width: Math.max(0, width), height: Math.max(0, height) });
        }
    }

    private pageElement(number: number): HTMLElement | null {
        return this.documentElement()?.nativeElement.querySelector<HTMLElement>(`[data-p-page="${number}"]`) ?? null;
    }

    private observePages() {
        const root = this.documentElement()?.nativeElement;
        const view = this.document.defaultView as any;
        if (!root || !view?.IntersectionObserver) return;
        this.intersectionObserver?.disconnect();
        this.intersectionObserver = new view.IntersectionObserver(
            (entries: IntersectionObserverEntry[]) => {
                const visible = new Set(this.visible());
                for (const entry of entries) {
                    const number = Number((entry.target as HTMLElement).getAttribute('data-p-page'));
                    if (entry.isIntersecting) visible.add(number);
                    else visible.delete(number);
                }
                this.visible.set(visible);
            },
            { root, rootMargin: '50% 0px' }
        );
        root.querySelectorAll('[data-p-page]').forEach((element) => this.intersectionObserver!.observe(element));
    }

    /** The scroll offset of a page in the document region. */
    private pageTop(element: HTMLElement): number {
        const root = this.documentElement()!.nativeElement;
        return element.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
    }

    private scrollToPage(number: number) {
        const root = this.documentElement()?.nativeElement;
        const element = this.pageElement(number);
        if (!root || !element) return;
        const gap = parseFloat(this.document.defaultView?.getComputedStyle(root).rowGap ?? '') || 0;
        root.scrollTop = Math.max(0, this.pageTop(element) - Math.min(gap, 16));
        this.scrollPage = number;
        this.anchor = { page: number, fraction: 0 };
    }

    /** Finds the current page from the scroll position: the page that fills most of the region. */
    private trackScroll() {
        const root = this.documentElement()?.nativeElement;
        if (!root || !this.ready()) return;
        const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-p-page]'));
        if (!elements.length) return;
        const rootRect = root.getBoundingClientRect();
        const top = rootRect.top;
        const bottom = rootRect.bottom;
        let best = 1;
        let bestVisible = -1;
        // binary search of the first page whose bottom is below the top of the region
        let low = 0;
        let high = elements.length - 1;
        while (low < high) {
            const middle = (low + high) >> 1;
            if (elements[middle].getBoundingClientRect().bottom <= top) low = middle + 1;
            else high = middle;
        }
        for (let index = low; index < elements.length; index++) {
            const rect = elements[index].getBoundingClientRect();
            if (rect.top >= bottom) break;
            const visible = Math.min(rect.bottom, bottom) - Math.max(rect.top, top);
            if (visible > bestVisible + 1) {
                bestVisible = visible;
                best = index + 1;
            }
        }
        const anchorElement = elements[low];
        const anchorRect = anchorElement.getBoundingClientRect();
        this.anchor = { page: low + 1, fraction: anchorRect.height ? clamp((top - anchorRect.top) / anchorRect.height, 0, 1) : 0 };
        // at the end of the document, the last page is the current one
        if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2 && root.scrollTop > 0) best = elements.length;
        this.scrollPage = best;
        if (best !== this.page()) {
            this.setPage(best);
        }
    }

    private restoreAnchor() {
        const root = this.documentElement()?.nativeElement;
        const element = this.pageElement(this.anchor.page);
        if (!root || !element) return;
        const gap = this.anchor.fraction ? 0 : Math.min(parseFloat(this.document.defaultView?.getComputedStyle(root).rowGap ?? '') || 0, 16);
        root.scrollTop = Math.max(0, this.pageTop(element) + this.anchor.fraction * element.offsetHeight - gap);
    }

    private setPage(page: number) {
        if (page === this.page()) return;
        this.page.set(page);
        this.onPageChange.emit({ page, numPages: this.numPages() });
        clearTimeout(this.pageAnnounceTimer);
        this.pageAnnounceTimer = setTimeout(() => this.announce(format(this.labelOf('pageAnnouncement'), this.page(), this.numPages())), 400);
    }

    private setZoom(zoom: PdfViewerZoom) {
        this.zoom.set(zoom);
        this.announce(format(this.labelOf('zoomAnnouncement'), Math.round(this.scale() * 100)));
    }

    /******************** Drawing ********************/

    private stateOf(number: number): PageState {
        let state = this.pageStates.get(number);
        if (!state) {
            state = {};
            this.pageStates.set(number, state);
        }
        return state;
    }

    private renderKey(): string {
        return `${this.cssScale()}|${this.rotation()}|${this.textLayer()}|${this.links()}`;
    }

    private scheduleRender() {
        if (this.renderScheduled || !isPlatformBrowser(this.platformId)) return;
        this.renderScheduled = true;
        setTimeout(() => {
            this.renderScheduled = false;
            this.processQueue();
        });
    }

    /** Draws the visible pages that are not drawn at the current scale, the nearest to the current page first, one at a time. */
    private async processQueue() {
        if (this.rendering || this.destroyed || !this.pdfDocument || !this.ready()) return;
        const key = this.renderKey();
        const current = this.page();
        const pending = Array.from(this.visible())
            .filter((number) => this.pageStates.get(number)?.key !== key)
            .sort((a, b) => Math.abs(a - current) - Math.abs(b - current));
        if (!pending.length) {
            this.evictPages();
            return;
        }
        this.rendering = true;
        const doc = this.pdfDocument;
        try {
            await this.renderPage(pending[0], key);
        } catch (error: any) {
            if (error?.name !== 'RenderingCancelledException' && doc === this.pdfDocument && !this.destroyed) {
                console.error('PdfViewer could not draw a page.', error);
                // do not try again at this scale
                const state = this.pageStates.get(pending[0]);
                if (state) state.key = key;
            }
        } finally {
            this.rendering = false;
        }
        if (!this.destroyed && doc === this.pdfDocument) this.processQueue();
    }

    private async renderPage(number: number, key: string) {
        const doc = this.pdfDocument;
        const pdfjs = this.pdfjs;
        const state = this.stateOf(number);
        const page = state.proxy ?? (state.proxy = await doc.getPage(number));
        const element = this.pageElement(number);
        if (doc !== this.pdfDocument || !element || key !== this.renderKey()) return;

        const scale = this.cssScale();
        const viewport = page.getViewport({ scale, rotation: (page.rotate + this.rotation()) % 360 });
        const ratio = this.document.defaultView?.devicePixelRatio || 1;
        const outputScale = Math.min(ratio, Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, viewport.width * viewport.height)));
        const canvas = this.document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width * outputScale));
        canvas.height = Math.max(1, Math.floor(viewport.height * outputScale));
        canvas.className = 'p-pdfviewer-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        state.renderTask?.cancel();
        const task = page.render({ canvas, viewport, transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined });
        state.renderTask = task;
        try {
            await task.promise;
        } finally {
            if (state.renderTask === task) state.renderTask = null;
        }
        if (doc !== this.pdfDocument || key !== this.renderKey() || !element.isConnected) return;

        state.canvas?.remove();
        element.appendChild(canvas);
        state.canvas = canvas;

        state.textLayer?.cancel();
        state.textLayer = null;
        state.textDiv?.remove();
        state.textDiv = undefined;
        state.highlighted = [];
        if (this.textLayer()) {
            const div = this.document.createElement('div');
            div.className = 'p-pdfviewer-text-layer';
            element.appendChild(div);
            state.textDiv = div;
            const textLayer = new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: div, viewport });
            state.textLayer = textLayer;
            await Promise.all([textLayer.render(), this.textOf(number)]);
            if (doc !== this.pdfDocument || state.textLayer !== textLayer) return;
        }

        state.linkDiv?.remove();
        state.linkDiv = undefined;
        if (this.links()) {
            try {
                const annotations = await page.getAnnotations({ intent: 'display' });
                if (doc !== this.pdfDocument || key !== this.renderKey()) return;
                const linkAnnotations = annotations.filter((annotation: any) => annotation.subtype === 'Link' && (annotation.url || annotation.dest));
                if (linkAnnotations.length) {
                    const layer = await this.renderLinks(page, viewport, linkAnnotations);
                    if (doc !== this.pdfDocument || key !== this.renderKey()) return;
                    state.linkDiv = layer;
                    element.appendChild(layer);
                }
            } catch (error) {
                console.error('PdfViewer could not read the links of a page.', error);
            }
        }

        state.key = key;
        this.drawn.update((drawn) => new Set(drawn).add(number));
        this.applyHighlights(number);
        if (this.pendingMatch >= 0 && this.matchLocation(this.pendingMatch)?.page === number) {
            const match = this.pendingMatch;
            this.pendingMatch = -1;
            this.scrollToMatch(match);
        }
    }

    /** Links over the page, named by the text under them. */
    private async renderLinks(page: any, viewport: any, annotations: any[]): Promise<HTMLElement> {
        const layer = this.document.createElement('div');
        layer.className = 'p-pdfviewer-link-layer';
        let items: any[] = [];
        try {
            items = (await page.getTextContent()).items.filter((item: any) => item.str !== undefined);
        } catch {
            items = [];
        }
        for (const annotation of annotations) {
            const [x0, y0, x1, y1] = annotation.rect;
            const [left, top] = viewport.convertToViewportPoint(x0, y0);
            const [right, bottom] = viewport.convertToViewportPoint(x1, y1);
            const link = this.document.createElement('a');
            link.className = 'p-pdfviewer-link';
            link.style.left = `${Math.min(left, right)}px`;
            link.style.top = `${Math.min(top, bottom)}px`;
            link.style.width = `${Math.abs(right - left)}px`;
            link.style.height = `${Math.abs(bottom - top)}px`;
            const text = items
                .filter((item) => {
                    const x = item.transform[4];
                    const y = item.transform[5];
                    return x >= Math.min(x0, x1) - 2 && x <= Math.max(x0, x1) && y >= Math.min(y0, y1) - 2 && y <= Math.max(y0, y1) + 2;
                })
                .map((item) => item.str)
                .join(' ')
                .trim();
            if (annotation.url) {
                link.href = annotation.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer nofollow';
                link.setAttribute('aria-label', text || annotation.url);
            } else if (annotation.dest) {
                const target = await this.destinationPage(annotation.dest);
                link.href = '#';
                link.setAttribute('aria-label', text || format(this.labelOf('page'), target ?? 1, this.numPages()));
                link.addEventListener('click', (event) => {
                    event.preventDefault();
                    if (target) this.goToPage(target);
                });
            } else {
                continue;
            }
            layer.appendChild(link);
        }
        return layer;
    }

    private async destinationPage(dest: unknown): Promise<number | null> {
        const doc = this.pdfDocument;
        try {
            const explicit = typeof dest === 'string' ? await doc.getDestination(dest) : dest;
            const ref = Array.isArray(explicit) ? explicit[0] : null;
            if (ref == null) return null;
            if (typeof ref === 'number') return ref + 1;
            return (await doc.getPageIndex(ref)) + 1;
        } catch {
            return null;
        }
    }

    /** Drops the drawings of the pages far from the current one. */
    private evictPages() {
        const drawn = Array.from(this.drawn());
        if (drawn.length <= MAX_DRAWN_PAGES) return;
        const visible = this.visible();
        const current = this.page();
        const candidates = drawn.filter((number) => !visible.has(number)).sort((a, b) => Math.abs(b - current) - Math.abs(a - current));
        const remove = candidates.slice(0, drawn.length - MAX_DRAWN_PAGES);
        if (!remove.length) return;
        const next = new Set(this.drawn());
        for (const number of remove) {
            const state = this.pageStates.get(number);
            if (state) {
                this.clearPage(state);
                state.proxy?.cleanup?.();
            }
            next.delete(number);
        }
        this.drawn.set(next);
    }

    private clearPage(state: PageState) {
        state.renderTask?.cancel();
        state.renderTask = null;
        state.textLayer?.cancel();
        state.textLayer = null;
        state.canvas?.remove();
        state.textDiv?.remove();
        state.linkDiv?.remove();
        state.canvas = state.textDiv = state.linkDiv = undefined;
        state.key = undefined;
        state.highlighted = [];
    }

    /******************** Search ********************/

    private textOf(number: number): Promise<PageText> {
        let text = this.texts.get(number);
        if (!text) {
            const doc = this.pdfDocument;
            const state = this.stateOf(number);
            text = (async () => {
                const page = state.proxy ?? (state.proxy = await doc.getPage(number));
                const content = await page.getTextContent();
                const items = content.items.filter((item: any) => item.str !== undefined);
                const result: PageText = { strings: items.map((item: any) => item.str as string), lineEnds: items.map((item: any) => !!item.hasEOL) };
                if (doc === this.pdfDocument) this.textCache.set(number, result);
                return result;
            })();
            text.catch(() => this.texts.delete(number));
            this.texts.set(number, text);
        }
        return text;
    }

    private findIn(text: PageText, query: string) {
        return pdfViewerFindMatches(text.strings, query, this.caseSensitive(), this.matchDiacritics(), text.lineEnds);
    }

    /** The page of a match and its index in the page. */
    private matchLocation(index: number): { page: number; local: number } | null {
        const counts = this.matchCounts();
        if (!counts || index < 0) return null;
        let rest = index;
        for (let page = 1; page <= counts.length; page++) {
            if (rest < counts[page - 1]) return { page, local: rest };
            rest -= counts[page - 1];
        }
        return null;
    }

    private moveMatch(delta: number) {
        const total = this.matchTotal();
        if (!total) return;
        const next = (((this.currentMatch() + delta) % total) + total) % total;
        this.currentMatch.set(next);
        this.onSearch.emit({ query: this.query(), total, current: next });
        this.announce(format(this.labelOf('matchCount'), next + 1, total));
        this.revealMatch(next);
    }

    private revealMatch(index: number) {
        const location = this.matchLocation(index);
        if (!location) return;
        if (this.drawn().has(location.page) && this.pageStates.get(location.page)?.textLayer) {
            this.afterRender(() => this.scrollToMatch(index));
        } else {
            this.pendingMatch = index;
            this.goToPage(location.page);
        }
    }

    private scrollToMatch(index: number) {
        const location = this.matchLocation(index);
        const root = this.documentElement()?.nativeElement;
        if (!location || !root) return;
        this.applyHighlights(location.page);
        const mark = this.pageElement(location.page)?.querySelector<HTMLElement>('[data-p-current-match]');
        if (!mark) return;
        const rootRect = root.getBoundingClientRect();
        const rect = mark.getBoundingClientRect();
        if (rect.top < rootRect.top || rect.bottom > rootRect.bottom) {
            root.scrollTop += rect.top - rootRect.top - root.clientHeight / 3;
        }
        if (rect.left < rootRect.left || rect.right > rootRect.right) {
            root.scrollLeft += rect.left - rootRect.left - root.clientWidth / 3;
        }
    }

    /** Highlights the matches of the search in the text layer of a page. */
    private applyHighlights(number: number) {
        const state = this.pageStates.get(number);
        const textLayer = state?.textLayer;
        if (!state || !textLayer) return;
        const divs: HTMLElement[] = textLayer.textDivs;
        const strings: string[] = textLayer.textContentItemsStr;
        for (const index of state.highlighted ?? []) {
            if (divs[index]) divs[index].textContent = strings[index];
        }
        state.highlighted = [];
        const counts = this.matchCounts();
        const query = this.query();
        const text = this.textCache.get(number);
        if (!counts || !query || !counts[number - 1] || !text || text.strings.length !== strings.length) return;
        const matches = this.findIn(text, query);
        const offset = counts.slice(0, number - 1).reduce((sum, count) => sum + count, 0);
        const current = this.currentMatch() - offset;
        // the parts of each item: [start, end, match index]
        const parts = new Map<number, [number, number, number][]>();
        matches.forEach((match, matchIndex) => {
            for (let item = match.startItem; item <= match.endItem; item++) {
                const start = item === match.startItem ? match.startOffset : 0;
                const end = item === match.endItem ? match.endOffset : strings[item].length;
                if (end > start) {
                    if (!parts.has(item)) parts.set(item, []);
                    parts.get(item)!.push([start, end, matchIndex]);
                }
            }
        });
        const highlightClass = 'p-pdfviewer-highlight';
        const currentClass = 'p-pdfviewer-highlight p-pdfviewer-highlight-current';
        for (const [item, ranges] of parts) {
            const div = divs[item];
            if (!div) continue;
            const text = strings[item];
            div.textContent = '';
            let position = 0;
            for (const [start, end, matchIndex] of ranges) {
                if (start > position) div.appendChild(this.document.createTextNode(text.slice(position, start)));
                const mark = this.document.createElement('mark');
                mark.className = matchIndex === current ? currentClass : highlightClass;
                if (matchIndex === current) mark.setAttribute('data-p-current-match', '');
                mark.textContent = text.slice(start, end);
                div.appendChild(mark);
                position = end;
            }
            if (position < text.length) div.appendChild(this.document.createTextNode(text.slice(position)));
            state.highlighted.push(item);
        }
    }

    private searchHasFocus(): boolean {
        const active = this.document.activeElement;
        return !!active && !!this.el.nativeElement.querySelector(`#${this.searchId}`)?.contains(active);
    }

    /******************** Toolbar ********************/

    private toolbarItemElements(): HTMLElement[] {
        const toolbar = this.toolbarElement()?.nativeElement;
        if (!toolbar) return [];
        return Array.from(toolbar.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href]')).filter((element) => !(element as HTMLButtonElement).disabled && element.getClientRects().length > 0);
    }

    /** Keeps one toolbar item in the tab sequence. */
    private syncRoving() {
        const items = this.toolbarItemElements();
        if (!items.length) return;
        const active = this.rovingItem && items.includes(this.rovingItem) ? this.rovingItem : items[0];
        this.rovingItem = active;
        for (const item of items) {
            item.tabIndex = item === active ? 0 : -1;
        }
    }

    /******************** Utilities ********************/

    private downloadName(): string {
        const name = this.fileName();
        if (name) return name;
        const src = this.src();
        if (typeof File !== 'undefined' && src instanceof File && src.name) return src.name;
        if (typeof src === 'string' || src instanceof URL) {
            try {
                const path = new URL(String(src), this.document.baseURI).pathname;
                const last = decodeURIComponent(path.split('/').pop() ?? '');
                if (last) return /\.pdf$/i.test(last) ? last : `${last}.pdf`;
            } catch {
                // not a URL
            }
        }
        return 'document.pdf';
    }

    private isRtl(): boolean {
        const view = this.document.defaultView;
        return !!view && view.getComputedStyle(this.el.nativeElement).direction === 'rtl';
    }

    private afterRender(callback: () => void) {
        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(callback, { injector: this.injector });
        }
    }

    private announce(message: string) {
        clearTimeout(this.announceTimer);
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }
}

@NgModule({
    imports: [PdfViewer, SharedModule],
    exports: [PdfViewer, SharedModule]
})
export class PdfViewerModule {}
