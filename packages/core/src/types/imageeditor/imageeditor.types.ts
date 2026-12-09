import { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link ImageEditor.pt}
 * @group Interface
 */
export interface ImageEditorPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the toolbar.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a button of the toolbar.
     */
    toolbarButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to a separator of the toolbar.
     */
    toolbarSeparator?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the zoom level shown in the toolbar.
     */
    zoomLevel?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the area below the toolbar, holding the stage and the tool panel.
     */
    body?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the focusable stage that shows the image.
     */
    stage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the canvas.
     */
    canvas?: PassThroughOption<HTMLCanvasElement, I>;
    /**
     * Used to pass attributes to the tool panel, a side panel on wide screens and a bottom sheet on small ones.
     */
    panel?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the header of the tool panel.
     */
    panelHeader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the title of the tool panel.
     */
    panelTitle?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the content of the tool panel.
     */
    panelContent?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a group of fields in the tool panel.
     */
    section?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a label in the tool panel.
     */
    label?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to a button of the tool panel.
     */
    button?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to a choice of a group, such as a crop preset, a filter or an annotation type.
     */
    option?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the list of annotations.
     */
    layers?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to an item of the list of annotations.
     */
    layer?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the loading message.
     */
    loading?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the error message.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the message shown without an image, which is also a drop zone.
     */
    empty?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in ImageEditor component.
 * @see {@link ImageEditorPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type ImageEditorPassThrough<I = unknown> = PassThrough<I, ImageEditorPassThroughOptions<I>>;

/**
 * Source of the image: an URL, a data URL, a File or a Blob.
 * @group Types
 */
export type ImageEditorSource = string | Blob | File | null | undefined;

/**
 * Loading state of the image.
 * @group Types
 */
export type ImageEditorStatus = 'empty' | 'loading' | 'loaded' | 'error';

/**
 * Tools that open a panel.
 * @group Types
 */
export type ImageEditorTool = 'crop' | 'transform' | 'resize' | 'adjust' | 'filters' | 'annotate';

/**
 * Built-in items of the toolbar. Any other string is a custom item rendered with the `toolbaritem` template.
 * @group Types
 */
export type ImageEditorToolbarItem = ImageEditorTool | 'open' | 'undo' | 'redo' | 'reset' | 'zoomIn' | 'zoomOut' | 'fit' | 'actualSize' | 'download' | 'save' | 'separator' | (string & {});

/**
 * Kinds of annotation. `select` is the drawing mode that selects, moves and resizes the annotations.
 * @group Types
 */
export type ImageEditorAnnotationType = 'pen' | 'line' | 'arrow' | 'rect' | 'ellipse' | 'text' | 'redact';

/**
 * Drawing mode of the annotate tool.
 * @group Types
 */
export type ImageEditorDrawMode = 'select' | ImageEditorAnnotationType;

/**
 * A point in pixels of the edited image.
 * @group Interface
 */
export interface ImageEditorPoint {
    /**
     * Distance from the left edge.
     */
    x: number;
    /**
     * Distance from the top edge.
     */
    y: number;
}

/**
 * A rectangle in pixels.
 * @group Interface
 */
export interface ImageEditorRect extends ImageEditorPoint {
    /**
     * Width.
     */
    width: number;
    /**
     * Height.
     */
    height: number;
}

/**
 * Crops the image to a rectangle, or to the ellipse inscribed in it.
 * @group Interface
 */
export interface ImageEditorCropOperation extends ImageEditorRect {
    type: 'crop';
    /**
     * `circle` keeps the ellipse inscribed in the rectangle, with transparent corners.
     */
    shape?: 'rect' | 'circle';
}

/**
 * Rotates the image clockwise around its center; the image grows to the bounding box of the rotated image, with transparent corners for angles that are not quarter turns.
 * @group Interface
 */
export interface ImageEditorRotateOperation {
    type: 'rotate';
    /**
     * Angle in degrees, clockwise.
     */
    angle: number;
}

/**
 * Flips the image, as in a mirror.
 * @group Interface
 */
export interface ImageEditorFlipOperation {
    type: 'flip';
    /**
     * Axis of the flip.
     */
    direction: 'horizontal' | 'vertical';
}

/**
 * Scales the image to a size in pixels.
 * @group Interface
 */
export interface ImageEditorResizeOperation {
    type: 'resize';
    /**
     * New width in pixels.
     */
    width: number;
    /**
     * New height in pixels.
     */
    height: number;
}

/**
 * A geometric operation. The operations apply in order to the original image, which is never changed.
 * @group Types
 */
export type ImageEditorOperation = ImageEditorCropOperation | ImageEditorRotateOperation | ImageEditorFlipOperation | ImageEditorResizeOperation;

/**
 * Color and detail adjustments, applied after the geometric operations. Every value is 0 when neutral.
 * @group Interface
 */
export interface ImageEditorAdjustments {
    /**
     * From -100 to 100.
     */
    brightness: number;
    /**
     * From -100 to 100.
     */
    contrast: number;
    /**
     * From -100 to 100; -100 removes the colors.
     */
    saturation: number;
    /**
     * From -100 to 100, about one and a half stops each way.
     */
    exposure: number;
    /**
     * From -100 (cooler, bluer) to 100 (warmer, more orange).
     */
    temperature: number;
    /**
     * Hue rotation from -180 to 180 degrees.
     */
    hue: number;
    /**
     * From 0 to 100.
     */
    grayscale: number;
    /**
     * From 0 to 100.
     */
    sepia: number;
    /**
     * From 0 to 100; 100 blurs with a radius of 2% of the shorter side of the image.
     */
    blur: number;
    /**
     * From 0 to 100.
     */
    sharpen: number;
}

/**
 * A drawing over the image, in pixels of the image after the geometric operations. Geometric operations added later move, rotate and scale the annotations with the image.
 * @group Interface
 */
export interface ImageEditorAnnotation {
    /**
     * Unique identifier.
     */
    id: string;
    /**
     * Kind of annotation.
     */
    type: ImageEditorAnnotationType;
    /**
     * Points of a `pen` stroke, or the start and the end of a `line` or an `arrow`.
     */
    points?: ImageEditorPoint[];
    /**
     * Left edge of a `rect`, `ellipse`, `text` or `redact` box, before its rotation.
     */
    x?: number;
    /**
     * Top edge of the box, before its rotation.
     */
    y?: number;
    /**
     * Width of the box.
     */
    width?: number;
    /**
     * Height of the box.
     */
    height?: number;
    /**
     * Rotation of the box around its center, in degrees, clockwise.
     */
    rotation?: number;
    /**
     * Stroke color, or text color.
     */
    color: string;
    /**
     * Stroke width in pixels of the image.
     */
    strokeWidth: number;
    /**
     * Fill color of a `rect` or an `ellipse`.
     */
    fill?: string | null;
    /**
     * Text of a `text` annotation; new lines start new lines.
     */
    text?: string;
    /**
     * Font family of a `text` annotation.
     */
    fontFamily?: string;
    /**
     * Font size in pixels of the image.
     */
    fontSize?: number;
}

/**
 * The edits: geometric operations, adjustments and annotations. The original image is never changed, so the same state can be saved and applied again later.
 * @group Interface
 */
export interface ImageEditorState {
    /**
     * Geometric operations in the order they apply.
     */
    operations: ImageEditorOperation[];
    /**
     * Color and detail adjustments.
     */
    adjustments: ImageEditorAdjustments;
    /**
     * Name of the filter preset the adjustments come from, if any.
     */
    filter?: string | null;
    /**
     * Annotations, drawn in order over the image.
     */
    annotations: ImageEditorAnnotation[];
}

/**
 * A crop preset.
 * @group Interface
 */
export interface ImageEditorCropPreset {
    /**
     * Text of the preset.
     */
    label: string;
    /**
     * Width divided by height, `free` for a crop area resized freely, or `original` for the aspect ratio of the image.
     */
    ratio: number | 'free' | 'original';
    /**
     * `circle` crops to a circle or an ellipse.
     */
    shape?: 'rect' | 'circle';
}

/**
 * A filter preset: a set of adjustments.
 * @group Interface
 */
export interface ImageEditorFilterPreset {
    /**
     * Unique name, kept in the `filter` of the state.
     */
    name: string;
    /**
     * Text of the preset.
     */
    label: string;
    /**
     * Adjustments of the preset; the others are neutral.
     */
    adjustments: Partial<ImageEditorAdjustments>;
}

/**
 * Size of an exported image. With only a width or a height, the other side keeps the aspect ratio.
 * @group Interface
 */
export interface ImageEditorExportSize {
    /**
     * Width in pixels.
     */
    width?: number;
    /**
     * Height in pixels.
     */
    height?: number;
    /**
     * Maximum width: a larger image is scaled down, keeping its aspect ratio.
     */
    maxWidth?: number;
    /**
     * Maximum height: a larger image is scaled down, keeping its aspect ratio.
     */
    maxHeight?: number;
    /**
     * Scale of the edited image, such as 0.5 for half its size.
     */
    scale?: number;
    /**
     * Color painted behind the image. Defaults to white for a JPEG, transparent otherwise.
     */
    background?: string;
}

/**
 * Options of the image given by the save and download buttons.
 * @group Interface
 */
export interface ImageEditorExportOptions extends ImageEditorExportSize {
    /**
     * Mime type, such as `image/jpeg` or `image/webp`.
     * @defaultValue 'image/png'
     */
    type?: string;
    /**
     * Quality of a lossy type, from 0 to 1.
     */
    quality?: number;
}

/**
 * Custom change event, emitted after every edit, undo, redo and reset.
 * @see {@link ImageEditor.onChange}
 * @group Events
 */
export interface ImageEditorChangeEvent {
    /**
     * The new state.
     */
    state: ImageEditorState;
    /**
     * Text of the change, such as "Rotate" or "Undo: Crop".
     */
    action: string;
}

/**
 * Custom save event, emitted by the save button and the `save` method.
 * @see {@link ImageEditor.onSave}
 * @group Events
 */
export interface ImageEditorSaveEvent {
    /**
     * The edited image.
     */
    blob: Blob;
    /**
     * Width in pixels.
     */
    width: number;
    /**
     * Height in pixels.
     */
    height: number;
    /**
     * Mime type.
     */
    type: string;
    /**
     * The edits, to keep them beside the original image.
     */
    state: ImageEditorState;
}

/**
 * Custom image load event.
 * @see {@link ImageEditor.onImageLoad}
 * @group Events
 */
export interface ImageEditorImageLoadEvent {
    /**
     * Width of the original image in pixels, after its EXIF orientation.
     */
    width: number;
    /**
     * Height of the original image in pixels, after its EXIF orientation.
     */
    height: number;
}

/**
 * Custom image error event.
 * @see {@link ImageEditor.onImageError}
 * @group Events
 */
export interface ImageEditorImageErrorEvent {
    /**
     * The source that could not be loaded.
     */
    src: ImageEditorSource;
    /**
     * `load` when the image can not be loaded or decoded, `tainted` when a remote image is not served with CORS, so its pixels can not be read.
     */
    reason: 'load' | 'tainted';
    /**
     * The error.
     */
    error: unknown;
}

/**
 * Texts of the component. `{0}`, `{1}`... are replaced by values.
 * @group Interface
 */
export interface ImageEditorLabels {
    /** Accessible name of the stage that shows the image, replaced by `ariaLabel`. */
    stage: string;
    /** Role description of the stage. */
    roleDescription: string;
    /** Instructions read with the stage. */
    instructions: string;
    /** Description of the edited image: {0} width, {1} height. */
    description: string;
    /**
     * Description of the annotations, an ICU plural message: `{count}` (or `{0}`) the number of annotations, `{list}` (or `{1}`) their names,
     * such as `{count, plural, one {# annotation: {list}.} other {# annotations: {list}.}}`.
     */
    annotationsDescription: string;
    /** Accessible name of the toolbar. */
    toolbar: string;
    open: string;
    crop: string;
    transform: string;
    resize: string;
    adjust: string;
    filters: string;
    annotate: string;
    undo: string;
    redo: string;
    reset: string;
    zoomIn: string;
    zoomOut: string;
    fit: string;
    actualSize: string;
    download: string;
    save: string;
    close: string;
    apply: string;
    cancel: string;
    /** Crop presets. */
    cropPresets: string;
    cropFree: string;
    cropOriginal: string;
    cropSquare: string;
    cropCircle: string;
    rotateLeft: string;
    rotateRight: string;
    flipHorizontal: string;
    flipVertical: string;
    straighten: string;
    width: string;
    height: string;
    lockRatio: string;
    brightness: string;
    contrast: string;
    saturation: string;
    exposure: string;
    temperature: string;
    hue: string;
    grayscale: string;
    sepia: string;
    blur: string;
    sharpen: string;
    resetAdjustments: string;
    filterNone: string;
    filterVivid: string;
    filterWarm: string;
    filterCool: string;
    filterMono: string;
    filterFaded: string;
    filterVintage: string;
    filterDramatic: string;
    filterSoft: string;
    /** Name of the default sans serif font of the text annotations. */
    fontSansSerif: string;
    /** Name of the default serif font of the text annotations. */
    fontSerif: string;
    /** Name of the default monospace font of the text annotations. */
    fontMonospace: string;
    /** Name of the default handwriting font of the text annotations. */
    fontHandwriting: string;
    drawMode: string;
    select: string;
    pen: string;
    line: string;
    arrow: string;
    rect: string;
    ellipse: string;
    text: string;
    redact: string;
    color: string;
    strokeWidth: string;
    fill: string;
    font: string;
    fontSize: string;
    textContent: string;
    defaultText: string;
    addAnnotation: string;
    deleteAnnotation: string;
    annotations: string;
    noAnnotations: string;
    /** Announced: {0} degrees. */
    rotated: string;
    flippedHorizontal: string;
    flippedVertical: string;
    /** Announced: {0} width, {1} height. */
    cropped: string;
    /** Announced: {0} width, {1} height. */
    resized: string;
    /** Announced: {0} name of the filter. */
    filterApplied: string;
    /** Announced: {0} kind of annotation. */
    annotationAdded: string;
    /** Announced: {0} kind of annotation. */
    annotationDeleted: string;
    /** Announced: {0} kind, {1} x, {2} y. */
    annotationSelected: string;
    /** Announced: {0} x, {1} y. */
    annotationMoved: string;
    /** Announced: {0} width, {1} height. */
    annotationResized: string;
    /** Announced: {0} what was undone. */
    undone: string;
    /** Announced: {0} what was redone. */
    redone: string;
    /** Announced after a reset. */
    resetDone: string;
    /** Announced: {0} zoom in percent. */
    zoomLevel: string;
    /** Announced: {0} width, {1} height. */
    loaded: string;
    /** Announced while the pen is selected and Enter is pressed. */
    penNeedsPointer: string;
    loading: string;
    error: string;
    /** Shown when a remote image is not served with CORS. */
    taintedError: string;
    retry: string;
    /** Shown without an image. */
    empty: string;
    /** Shown while an image is dragged over the component. */
    dropHere: string;
    /** Name of the change of the adjustments, kept in the undo history. */
    adjustmentsChanged: string;
    /** Name of the changes of an annotation, kept in the undo history. */
    annotationChanged: string;
}

/**
 * Context of the error template.
 * @group Interface
 */
export interface ImageEditorErrorTemplateContext {
    /**
     * The source that could not be loaded.
     */
    $implicit: ImageEditorSource;
    /**
     * `load` or `tainted`.
     */
    reason: 'load' | 'tainted';
    /**
     * Loads the source again.
     */
    reload: () => void;
}

/**
 * Context of the template of the custom toolbar items.
 * @group Interface
 */
export interface ImageEditorToolbarItemTemplateContext {
    /**
     * Name of the item in the `toolbar` input.
     */
    $implicit: string;
    /**
     * The editor, to call its methods.
     */
    editor: any;
}

/**
 * Defines valid templates in ImageEditor.
 * @group Templates
 */
export interface ImageEditorTemplates {
    /**
     * Custom item of the toolbar, for every name of the `toolbar` input that is not a built-in item.
     * @param {ImageEditorToolbarItemTemplateContext} context - item context.
     */
    toolbaritem(context: ImageEditorToolbarItemTemplateContext): TemplateRef<ImageEditorToolbarItemTemplateContext>;
    /**
     * Custom content shown while the image loads.
     */
    loading(): TemplateRef<void>;
    /**
     * Custom content shown when the image can not be loaded.
     * @param {ImageEditorErrorTemplateContext} context - error context.
     */
    error(context: ImageEditorErrorTemplateContext): TemplateRef<ImageEditorErrorTemplateContext>;
    /**
     * Custom content shown without an image.
     */
    empty(): TemplateRef<void>;
}
