import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link QRCode.pt}
 * @group Interface
 */
export interface QRCodePassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the SVG element that draws the code, with the img role.
     */
    svg?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the canvas element that draws the code in canvas mode, with the img role.
     */
    canvas?: PassThroughOption<HTMLCanvasElement, I>;
    /**
     * Used to pass attributes to the background rectangle of the SVG.
     */
    background?: PassThroughOption<SVGRectElement, I>;
    /**
     * Used to pass attributes to the path of the data modules.
     */
    modules?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the path of the three finder patterns.
     */
    finders?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the SVG image element of the icon, when the icon is an URL.
     */
    image?: PassThroughOption<SVGImageElement, I>;
    /**
     * Used to pass attributes to the element that holds the icon template.
     */
    icon?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the status overlay's DOM element.
     */
    overlay?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the status icon's DOM element.
     */
    statusIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the status text's DOM element.
     */
    statusText?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the refresh Button component.
     */
    pcRefreshButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the live region that announces the status.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in QRCode component.
 * @see {@link QRCodePassThroughOptions}
 *
 * @template I Type of instance.
 */
export type QRCodePassThrough<I = unknown> = PassThrough<I, QRCodePassThroughOptions<I>>;

/**
 * Error correction level: the share of the symbol that can be damaged or hidden and still be read.
 * - `L`: about 7%.
 * - `M`: about 15%.
 * - `Q`: about 25%.
 * - `H`: about 30%, always used with an icon.
 * @group Types
 */
export type QRCodeErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

/**
 * How the code is drawn.
 * - `svg`: an inline SVG, crisp at any zoom and rendered on the server.
 * - `canvas`: a canvas drawn in the browser, at the resolution of the screen.
 * @group Types
 */
export type QRCodeRenderType = 'svg' | 'canvas';

/**
 * Shape of the data modules.
 * - `square`: plain squares.
 * - `rounded`: squares whose free corners are rounded.
 * - `dots`: circles.
 * @group Types
 */
export type QRCodeModuleStyle = 'square' | 'rounded' | 'dots';

/**
 * Shape of the three finder patterns in the corners.
 * @group Types
 */
export type QRCodeFinderStyle = 'square' | 'rounded';

/**
 * State of the code. Every status but `active` covers the code with an overlay.
 * - `active`: the code can be scanned.
 * - `loading`: a new code is being fetched, with a spinner.
 * - `expired`: the code is no longer valid, with a refresh button that emits `onRefresh`.
 * - `scanned`: the code was scanned, with a check mark.
 * @group Types
 */
export type QRCodeStatus = 'active' | 'loading' | 'expired' | 'scanned';

/**
 * Image format of `toDataURL()` and `download()`.
 * @group Types
 */
export type QRCodeExportType = 'png' | 'svg';

/**
 * Texts of the component.
 * @group Interface
 */
export interface QRCodeLabels {
    /** Accessible name of the code. */
    qrcode: string;
    /** Status text while loading, announced and given as description. */
    loading: string;
    /** Status text of an expired code. */
    expired: string;
    /** Status text of a scanned code. */
    scanned: string;
    /** Refresh button of an expired code. */
    refresh: string;
}

/**
 * Custom refresh event.
 * @see {@link QRCode.onRefresh}
 * @group Events
 */
export interface QRCodeRefreshEvent {
    /**
     * Browser event, the click on the refresh button, or undefined when the template calls `refresh()`.
     */
    originalEvent?: Event;
    /**
     * Value of the expired code.
     */
    value: string;
}

/**
 * Context of the status template.
 * @group Interface
 */
export interface QRCodeStatusTemplateContext {
    /**
     * Current status.
     */
    $implicit: QRCodeStatus;
    /**
     * Current status.
     */
    status: QRCodeStatus;
    /**
     * Emits `onRefresh`, for a custom refresh button.
     */
    refresh: (event?: Event) => void;
}

/**
 * Context of the icon template.
 * @group Interface
 */
export interface QRCodeIconTemplateContext {
    /**
     * Size of the icon, in pixels.
     */
    $implicit: number;
    /**
     * Size of the icon, in pixels.
     */
    size: number;
}

/**
 * Defines valid templates in QRCode.
 * @group Templates
 */
export interface QRCodeTemplates {
    /**
     * Custom content of the status overlay.
     * @param {QRCodeStatusTemplateContext} context - status context.
     */
    status(context: QRCodeStatusTemplateContext): TemplateRef<QRCodeStatusTemplateContext>;
    /**
     * Custom icon in the center of the code, in place of the `icon` URL.
     * @param {QRCodeIconTemplateContext} context - icon context.
     */
    icon(context: QRCodeIconTemplateContext): TemplateRef<QRCodeIconTemplateContext>;
}
