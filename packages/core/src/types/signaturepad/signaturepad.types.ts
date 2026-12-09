import { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link SignaturePad.pt}
 * @group Interface
 */
export interface SignaturePadPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the list of the drawing modes, Draw and Type.
     */
    tabList?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a drawing mode tab.
     */
    tab?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the panel that holds the pad and the typed signature field.
     */
    panel?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the drawing surface, the element that receives the pointer.
     */
    pad?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the canvas.
     */
    canvas?: PassThroughOption<HTMLCanvasElement, I>;
    /**
     * Used to pass attributes to the text shown on the empty pad.
     */
    placeholder?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the line drawn under the signature.
     */
    baseline?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the field of the typed signature.
     */
    typedField?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the label of the typed signature input.
     */
    typedLabel?: PassThroughOption<HTMLLabelElement, I>;
    /**
     * Used to pass attributes to the typed signature input.
     */
    typedInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the toolbar.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a toolbar button.
     */
    button?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the icon of a toolbar button.
     */
    buttonIcon?: PassThroughOption<SVGElement, I>;
}

/**
 * Defines valid pass-through options in SignaturePad component.
 * @see {@link SignaturePadPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type SignaturePadPassThrough<I = unknown> = PassThrough<I, SignaturePadPassThroughOptions<I>>;

/**
 * Format of the form value: a PNG data URL, an SVG document, or the strokes as data that can be restored.
 * @group Types
 */
export type SignaturePadValueFormat = 'png' | 'svg' | 'points';

/**
 * How the signature is made: drawn with a pointer, or typed and rendered in a script font.
 * @group Types
 */
export type SignaturePadMode = 'draw' | 'type';

/**
 * A point of a stroke.
 * @group Interface
 */
export interface SignaturePadPoint {
    /**
     * Distance from the left edge of the pad, in CSS pixels.
     */
    x: number;
    /**
     * Distance from the top edge of the pad, in CSS pixels.
     */
    y: number;
    /**
     * Milliseconds since the start of the stroke.
     */
    time: number;
    /**
     * Pressure of a pen, from 0 to 1. Absent for the mouse and touch.
     */
    pressure?: number;
}

/**
 * A stroke, from the moment the pointer goes down to the moment it goes up.
 * @group Interface
 */
export interface SignaturePadStroke {
    /**
     * Points of the stroke.
     */
    points: SignaturePadPoint[];
    /**
     * Color of the stroke. Absent when the pen color comes from the theme.
     */
    color?: string;
    /**
     * Width of the thinnest part of the line, in CSS pixels.
     */
    minWidth: number;
    /**
     * Width of the thickest part of the line, in CSS pixels.
     */
    maxWidth: number;
    /**
     * Kind of pointer that drew the stroke.
     */
    pointerType?: string;
}

/**
 * The signature as data, the value of the 'points' format. It can be stored and given back to the component, which draws it again.
 * @group Interface
 */
export interface SignaturePadData {
    /**
     * Width of the drawing area, in CSS pixels.
     */
    width: number;
    /**
     * Height of the drawing area, in CSS pixels.
     */
    height: number;
    /**
     * Strokes of a drawn signature.
     */
    strokes: SignaturePadStroke[];
    /**
     * Text of a typed signature.
     */
    typed?: string;
    /**
     * Font family of a typed signature.
     */
    font?: string;
    /**
     * Color of a typed signature. Absent when the pen color comes from the theme.
     */
    color?: string;
    /**
     * Image the strokes were drawn over: a PNG or SVG value given to the component, as a data URL.
     */
    image?: string;
}

/**
 * Options of the image exports.
 * @group Interface
 */
export interface SignaturePadExportOptions {
    /**
     * Pixel density of the image: 2 gives an image twice as wide and high as the pad. Defaults to the device pixel ratio, at least 1.
     */
    scale?: number;
    /**
     * Quality from 0 to 1 of a 'image/jpeg' or 'image/webp' image.
     */
    quality?: number;
    /**
     * Background of the image, which is transparent unless backgroundColor is set. A JPEG image gets a white background by default.
     */
    background?: string;
}

/**
 * Custom stroke event.
 * @see {@link SignaturePad.onBegin}
 * @see {@link SignaturePad.onEnd}
 * @group Events
 */
export interface SignaturePadStrokeEvent {
    /**
     * Browser event.
     */
    originalEvent: PointerEvent;
    /**
     * The stroke being drawn, or drawn.
     */
    stroke: SignaturePadStroke;
}

/**
 * Custom change event.
 * @see {@link SignaturePad.onChange}
 * @group Events
 */
export interface SignaturePadChangeEvent {
    /**
     * The new value in the valueFormat, null without a signature.
     */
    value: string | SignaturePadData | null;
    /**
     * Whether the pad is empty.
     */
    empty: boolean;
}

/**
 * Texts of the component, replaceable with the labels input or the `signaturePad` section of the translation. `{0}` is replaced by a value.
 * @group Interface
 */
export interface SignaturePadLabels {
    /**
     * Accessible name of the component, replaced by `ariaLabel` and `ariaLabelledBy`.
     */
    signature: string;
    /**
     * Accessible name of the pad, followed by its status.
     */
    pad: string;
    /**
     * Status of the pad without a signature.
     */
    empty: string;
    /**
     * Status of the pad with a drawn signature.
     */
    signed: string;
    /**
     * Status of the pad with a typed signature. {0} is the typed text.
     */
    typedSigned: string;
    /**
     * Instructions read with the pad, linked with aria-describedby.
     */
    instructions: string;
    /**
     * Instructions read with the pad when the signature can not be typed.
     */
    drawInstructions: string;
    /**
     * Text shown on the empty pad.
     */
    placeholder: string;
    /**
     * Accessible name of the list of the drawing modes.
     */
    modes: string;
    /**
     * Tab of the drawn signature.
     */
    draw: string;
    /**
     * Tab of the typed signature.
     */
    type: string;
    /**
     * Label of the typed signature input.
     */
    typedInput: string;
    /**
     * Accessible name of the toolbar.
     */
    toolbar: string;
    /**
     * Undo button.
     */
    undo: string;
    /**
     * Redo button.
     */
    redo: string;
    /**
     * Clear button.
     */
    clear: string;
    /**
     * Announced when the pad gets a signature.
     */
    signedMessage: string;
    /**
     * Announced when the signature is cleared.
     */
    clearedMessage: string;
    /**
     * Announced when a stroke is undone.
     */
    undoneMessage: string;
    /**
     * Announced when a stroke is redone.
     */
    redoneMessage: string;
}

/**
 * Context of the placeholder template.
 * @group Interface
 */
export interface SignaturePadPlaceholderTemplateContext {
    /**
     * The drawing mode.
     */
    $implicit: SignaturePadMode;
}

/**
 * Defines valid templates in SignaturePad.
 * @group Templates
 */
export interface SignaturePadTemplates {
    /**
     * Custom content shown on the empty pad.
     * @param {SignaturePadPlaceholderTemplateContext} context - placeholder context.
     */
    placeholder(context: SignaturePadPlaceholderTemplateContext): TemplateRef<SignaturePadPlaceholderTemplateContext>;
}
