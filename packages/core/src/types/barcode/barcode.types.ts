import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Barcode.pt}
 * @group Interface
 */
export interface BarcodePassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the SVG element that draws the barcode, with the img role.
     */
    svg?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the background rectangle of the SVG.
     */
    background?: PassThroughOption<SVGRectElement, I>;
    /**
     * Used to pass attributes to the path of the bars.
     */
    bars?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the path of the bearer bars of ITF-14.
     */
    bearer?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the SVG text elements of the human-readable value.
     */
    text?: PassThroughOption<SVGTextElement, I>;
    /**
     * Used to pass attributes to the element displayed in place of the barcode when the value is invalid.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the icon of the error state.
     */
    errorIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the title of the error state.
     */
    errorTitle?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the reason of the error state.
     */
    errorMessage?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the live region that announces errors.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in Barcode component.
 * @see {@link BarcodePassThroughOptions}
 *
 * @template I Type of instance.
 */
export type BarcodePassThrough<I = unknown> = PassThrough<I, BarcodePassThroughOptions<I>>;

/**
 * Symbology of the barcode.
 * - `code128`: Code 128, any ASCII text, with the code sets chosen for the shortest symbol.
 * - `ean13`: EAN-13, 12 digits and a check digit, on retail products.
 * - `ean8`: EAN-8, 7 digits and a check digit, on small products.
 * - `upca`: UPC-A, 11 digits and a check digit, on retail products in North America.
 * - `upce`: UPC-E, the zero-suppressed UPC-A: a number system 0 or 1, 6 digits and a check digit.
 * - `code39`: Code 39, upper case letters, digits and `- . $ / + %` and space.
 * - `itf14`: ITF-14, 13 digits and a check digit, on shipping cartons, with bearer bars.
 * - `itf`: Interleaved 2 of 5, an even number of digits.
 * - `codabar`: Codabar, digits and `- $ : / . +` between start and stop letters A to D.
 * @group Types
 */
export type BarcodeFormat = 'code128' | 'ean13' | 'ean8' | 'upca' | 'upce' | 'code39' | 'itf14' | 'itf' | 'codabar';

/**
 * Why a value cannot be encoded.
 * - `invalid-character`: a character the format cannot encode, or a UPC-E number system other than 0 or 1.
 * - `invalid-length`: the value is empty or does not have a length the format accepts.
 * - `invalid-check-digit`: the check digit given does not match the one computed from the other digits.
 * - `invalid-format`: the format is unknown.
 * @group Types
 */
export type BarcodeErrorReason = 'invalid-character' | 'invalid-length' | 'invalid-check-digit' | 'invalid-format';

/**
 * Image format of `toDataURL()` and `download()`.
 * @group Types
 */
export type BarcodeExportType = 'png' | 'svg';

/**
 * Texts of the component.
 * @group Interface
 */
export interface BarcodeLabels {
    /** Start of the accessible name, followed by the format and the value. */
    barcode: string;
    /** Title of the error state. */
    invalid: string;
    /** Reason shown when the value has a character the format cannot encode. */
    invalidCharacter: string;
    /** Reason shown when the value does not have a length the format accepts. */
    invalidLength: string;
    /** Reason shown when the check digit is wrong. */
    invalidCheckDigit: string;
    /** Reason shown when the format is unknown. */
    invalidFormat: string;
}

/**
 * Custom error event.
 * @see {@link Barcode.onError}
 * @group Events
 */
export interface BarcodeErrorEvent {
    /**
     * Why the value cannot be encoded.
     */
    reason: BarcodeErrorReason;
    /**
     * Description of the problem, in English, for example "the check digit of this EAN-13 should be 1, not 2.".
     */
    message: string;
    /**
     * The value that cannot be encoded.
     */
    value: string;
    /**
     * The format of the barcode.
     */
    format: BarcodeFormat;
}

/**
 * Context of the error template.
 * @group Interface
 */
export interface BarcodeErrorTemplateContext {
    /**
     * The error.
     */
    $implicit: BarcodeErrorEvent;
    /**
     * Why the value cannot be encoded.
     */
    reason: BarcodeErrorReason;
    /**
     * Description of the problem, in English.
     */
    message: string;
}

/**
 * Defines valid templates in Barcode.
 * @group Templates
 */
export interface BarcodeTemplates {
    /**
     * Custom content displayed in place of the barcode when the value is invalid.
     * @param {BarcodeErrorTemplateContext} context - error context.
     */
    error(context: BarcodeErrorTemplateContext): TemplateRef<BarcodeErrorTemplateContext>;
}
