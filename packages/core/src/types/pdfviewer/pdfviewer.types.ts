import type { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link PdfViewer.pt}
 * @group Interface
 */
export interface PdfViewerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the toolbar.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the groups of controls of the toolbar.
     */
    toolbarGroup?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the buttons of the toolbar and of the search bar.
     */
    toolbarButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the page number input.
     */
    pageInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the number of pages next to the page input.
     */
    pageCount?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the zoom select.
     */
    zoomSelect?: PassThroughOption<HTMLSelectElement, I>;
    /**
     * Used to pass attributes to the search bar.
     */
    search?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the search input.
     */
    searchInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the number of matches of the search.
     */
    matchCount?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the progress bar shown while the document loads.
     */
    progress?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the scrollable region that holds the pages.
     */
    document?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the pages.
     */
    page?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the placeholders shown while the pages are drawn.
     */
    placeholder?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the error, empty and password messages.
     */
    message?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the password input.
     */
    passwordInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the button that opens a protected document.
     */
    passwordButton?: PassThroughOption<HTMLButtonElement, I>;
}

/**
 * Defines valid pass-through options in PdfViewer component.
 * @see {@link PdfViewerPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type PdfViewerPassThrough<I = unknown> = PassThrough<I, PdfViewerPassThroughOptions<I>>;

/**
 * Source of a PdfViewer: the URL of a PDF file, its bytes, or a Blob such as a File picked by the user.
 * @group Types
 */
export type PdfViewerSource = string | URL | Uint8Array | ArrayBuffer | Blob;

/**
 * Zoom of a PdfViewer: a factor, 1 being the real size of the page, or a fit mode. `auto` fits the width of the page, up to its real size.
 * @group Types
 */
export type PdfViewerZoom = number | 'auto' | 'page-fit' | 'page-width';

/**
 * Rotation of the pages, clockwise, in degrees.
 * @group Types
 */
export type PdfViewerRotation = 0 | 90 | 180 | 270;

/**
 * The controls of the toolbar.
 * @group Types
 */
export type PdfViewerToolbarItem = 'pages' | 'zoom' | 'rotate' | 'search' | 'download' | 'fullscreen';

/**
 * State of a PdfViewer: no source, loading the document, waiting for a password, failed, or showing the document.
 * @group Types
 */
export type PdfViewerStatus = 'empty' | 'loading' | 'password' | 'error' | 'ready';

/**
 * Kind of a PdfViewer error.
 * - `library`: pdfjs-dist, the optional peer dependency that reads the PDF files, is not installed or could not be loaded
 * - `invalid`: the file is not a PDF document, or is damaged
 * - `missing`: the server answered that the file does not exist
 * - `network`: the file could not be downloaded
 * - `unknown`: any other error
 * @group Types
 */
export type PdfViewerErrorType = 'library' | 'invalid' | 'missing' | 'network' | 'unknown';

/**
 * Information of a PDF document, from its metadata. A field is undefined when the document does not set it.
 * @group Interface
 */
export interface PdfViewerDocumentInfo {
    /**
     * Title of the document.
     */
    title?: string;
    /**
     * Author of the document.
     */
    author?: string;
    /**
     * Subject of the document.
     */
    subject?: string;
    /**
     * Keywords of the document.
     */
    keywords?: string;
    /**
     * Application that created the original document.
     */
    creator?: string;
    /**
     * Application that produced the PDF file.
     */
    producer?: string;
    /**
     * Creation date.
     */
    creationDate?: Date;
    /**
     * Date of the last change.
     */
    modificationDate?: Date;
    /**
     * Version of the PDF format, such as `1.7`.
     */
    pdfVersion?: string;
}

/**
 * Custom load event.
 * @see {@link PdfViewer.onLoad}
 * @group Events
 */
export interface PdfViewerLoadEvent {
    /**
     * Number of pages of the document.
     */
    numPages: number;
    /**
     * Information of the document.
     */
    info: PdfViewerDocumentInfo;
    /**
     * Unique identifier of the document, the same for every copy of the file.
     */
    fingerprint: string | null;
}

/**
 * Custom error event.
 * @see {@link PdfViewer.onError}
 * @group Events
 */
export interface PdfViewerError {
    /**
     * Kind of the error.
     */
    type: PdfViewerErrorType;
    /**
     * Message of the error, for the developer.
     */
    message: string;
    /**
     * HTTP status of the response, for the missing and network errors when it is known.
     */
    status?: number;
    /**
     * The original error.
     */
    error?: unknown;
}

/**
 * Custom page change event.
 * @see {@link PdfViewer.onPageChange}
 * @group Events
 */
export interface PdfViewerPageChangeEvent {
    /**
     * The current page, from 1.
     */
    page: number;
    /**
     * Number of pages of the document.
     */
    numPages: number;
}

/**
 * Custom password event.
 * @see {@link PdfViewer.onPassword}
 * @group Events
 */
export interface PdfViewerPasswordEvent {
    /**
     * Whether the document asks for a password, or the password that was given is wrong.
     */
    reason: 'required' | 'incorrect';
}

/**
 * Custom progress event.
 * @see {@link PdfViewer.onProgress}
 * @group Events
 */
export interface PdfViewerProgressEvent {
    /**
     * Bytes loaded.
     */
    loaded: number;
    /**
     * Size of the file in bytes, 0 when the server does not tell it.
     */
    total: number;
}

/**
 * Custom search event.
 * @see {@link PdfViewer.onSearch}
 * @group Events
 */
export interface PdfViewerSearchEvent {
    /**
     * The searched text.
     */
    query: string;
    /**
     * Number of matches in the document.
     */
    total: number;
    /**
     * Index of the current match from 0, -1 without match.
     */
    current: number;
}

/**
 * Texts of PdfViewer, replaceable with the labels input or the `pdfViewer` section of the translation. `{0}` and `{1}` are replaced by values.
 * @group Interface
 */
export interface PdfViewerLabels {
    /**
     * Name of the scrollable region that holds the pages.
     */
    document: string;
    /**
     * Name of a page, `{0}` is its number and `{1}` the number of pages.
     */
    page: string;
    /**
     * Name of the toolbar.
     */
    toolbar: string;
    /**
     * Previous page button.
     */
    previousPage: string;
    /**
     * Next page button.
     */
    nextPage: string;
    /**
     * Name of the page number input.
     */
    pageInput: string;
    /**
     * Number of pages next to the page input, `{0}` is the number of pages.
     */
    pageCount: string;
    /**
     * Zoom out button.
     */
    zoomOut: string;
    /**
     * Zoom in button.
     */
    zoomIn: string;
    /**
     * Name of the zoom select.
     */
    zoom: string;
    /**
     * Automatic zoom option.
     */
    zoomAuto: string;
    /**
     * Page fit zoom option.
     */
    zoomPageFit: string;
    /**
     * Page width zoom option.
     */
    zoomPageWidth: string;
    /**
     * Fit to width button.
     */
    fitWidth: string;
    /**
     * Rotate button.
     */
    rotate: string;
    /**
     * Search button.
     */
    search: string;
    /**
     * Name and placeholder of the search input.
     */
    searchInput: string;
    /**
     * Previous match button.
     */
    previousMatch: string;
    /**
     * Next match button.
     */
    nextMatch: string;
    /**
     * Close search button.
     */
    closeSearch: string;
    /**
     * Position of the current match, `{0}` is its number and `{1}` the number of matches.
     */
    matchCount: string;
    /**
     * Shown when the search finds nothing.
     */
    noMatches: string;
    /**
     * Announced when the search ends. `{count}` (or `{0}`) is the number of matches, usually in an ICU plural such as `{count, plural, one {# match} other {# matches}}`.
     */
    matchesAnnouncement: string;
    /**
     * Download button.
     */
    download: string;
    /**
     * Full screen button.
     */
    fullscreen: string;
    /**
     * Full screen button while the viewer is in full screen.
     */
    exitFullscreen: string;
    /**
     * Shown and announced while the document loads.
     */
    loading: string;
    /**
     * Announced when the document is shown. `{count}` (or `{0}`) is the number of pages, usually in an ICU plural such as `{count, plural, one {# page} other {# pages}}`.
     */
    loaded: string;
    /**
     * Announced when the current page changes, `{0}` is the page and `{1}` the number of pages.
     */
    pageAnnouncement: string;
    /**
     * Announced when the zoom changes, `{0}` is the zoom in percent.
     */
    zoomAnnouncement: string;
    /**
     * Title of the password form.
     */
    passwordTitle: string;
    /**
     * Text of the password form.
     */
    passwordPrompt: string;
    /**
     * Label of the password input.
     */
    passwordInput: string;
    /**
     * Button that opens a protected document.
     */
    passwordSubmit: string;
    /**
     * Shown when the password is wrong.
     */
    passwordIncorrect: string;
    /**
     * Title of the error message.
     */
    errorTitle: string;
    /**
     * Error message when pdfjs-dist is not available.
     */
    errorLibrary: string;
    /**
     * Error message for a file that is not a PDF document.
     */
    errorInvalid: string;
    /**
     * Error message for a file that does not exist.
     */
    errorMissing: string;
    /**
     * Error message for a file that could not be downloaded.
     */
    errorNetwork: string;
    /**
     * Error message for any other error.
     */
    errorUnknown: string;
    /**
     * Shown without source.
     */
    empty: string;
}

/**
 * Options of the PdfViewer components of an application, set with providePdfViewer.
 * @group Interface
 */
export interface PdfViewerOptions {
    /**
     * URL of the pdf.js worker, such as `/pdf.worker.min.mjs` once the file is copied from `node_modules/pdfjs-dist/build` with the assets of the
     * application: each viewer then reads its documents in a web worker of its own. Without it, the documents are read in the main thread.
     */
    workerSrc?: string;
    /**
     * URL of the folder of the character maps of pdf.js, such as `/cmaps/`, needed by some documents in Chinese, Japanese or Korean.
     */
    cMapUrl?: string;
    /**
     * URL of the folder of the standard fonts of pdf.js, such as `/standard_fonts/`, for the documents that use the 14 standard fonts without embedding
     * them. The fonts of the system are used otherwise.
     */
    standardFontDataUrl?: string;
    /**
     * URL of the folder of the WebAssembly decoders of pdf.js, such as `/wasm/`, for the JPEG 2000 images and some color profiles.
     */
    wasmUrl?: string;
    /**
     * Loads pdf.js, `() => import('pdfjs-dist')` by default. Use it to load another build, such as `() => import('pdfjs-dist/legacy/build/pdf.mjs')` for
     * older browsers.
     */
    loader?: () => Promise<unknown>;
    /**
     * Other options of the documents, passed to the getDocument function of pdf.js, such as `withCredentials` or `httpHeaders`.
     */
    documentOptions?: Record<string, unknown>;
}

/**
 * Context of the toolbar templates.
 * @group Interface
 */
export interface PdfViewerToolbarTemplateContext {
    /**
     * The PdfViewer, to call its methods such as `nextPage()`, `zoomIn()` or `download()`.
     */
    $implicit: any;
    /**
     * The current page, from 1.
     */
    page: number;
    /**
     * Number of pages, 0 until the document is loaded.
     */
    numPages: number;
    /**
     * The zoom factor shown, 1 being the real size.
     */
    scale: number;
    /**
     * Whether the document is shown.
     */
    ready: boolean;
}

/**
 * Context of the error template.
 * @group Interface
 */
export interface PdfViewerErrorTemplateContext {
    /**
     * The error.
     */
    $implicit: PdfViewerError;
    /**
     * The error.
     */
    error: PdfViewerError;
}

/**
 * Defines valid templates in PdfViewer.
 * @group Templates
 */
export interface PdfViewerTemplates {
    /**
     * Custom template of the whole toolbar, which keeps the toolbar role, its label and its keyboard support.
     * @param {Object} context - toolbar data.
     */
    toolbar(context: PdfViewerToolbarTemplateContext): TemplateRef<PdfViewerToolbarTemplateContext>;
    /**
     * Custom content at the start of the toolbar.
     * @param {Object} context - toolbar data.
     */
    toolbarstart(context: PdfViewerToolbarTemplateContext): TemplateRef<PdfViewerToolbarTemplateContext>;
    /**
     * Custom content at the end of the toolbar.
     * @param {Object} context - toolbar data.
     */
    toolbarend(context: PdfViewerToolbarTemplateContext): TemplateRef<PdfViewerToolbarTemplateContext>;
    /**
     * Custom template of the error message.
     * @param {Object} context - error data.
     */
    error(context: PdfViewerErrorTemplateContext): TemplateRef<PdfViewerErrorTemplateContext>;
}
