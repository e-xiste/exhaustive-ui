import { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link ImageCropper.pt}
 * @group Interface
 */
export interface ImageCropperPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the viewport, the area that clips the image and receives the pointer.
     */
    viewport?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the image's DOM element.
     */
    image?: PassThroughOption<HTMLImageElement, I>;
    /**
     * Used to pass attributes to the focusable crop area, which dims everything around it.
     */
    cropArea?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the rule of thirds grid.
     */
    grid?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a line of the grid.
     */
    gridLine?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to a resize handle of the crop area, shown with a free aspect ratio.
     */
    handle?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the loading message.
     */
    loading?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the loading icon.
     */
    loadingIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the error message.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the error icon.
     */
    errorIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the message shown without an image.
     */
    empty?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in ImageCropper component.
 * @see {@link ImageCropperPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type ImageCropperPassThrough<I = unknown> = PassThrough<I, ImageCropperPassThroughOptions<I>>;

/**
 * Source of the image: an URL, a File or a Blob. Object URLs created for a File or a Blob are revoked when the source changes and when the component is destroyed.
 * @group Types
 */
export type ImageCropperSource = string | Blob | File | null | undefined;

/**
 * Shape of the crop area.
 * @group Types
 */
export type ImageCropperShape = 'rect' | 'round';

/**
 * Loading state of the image.
 * @group Types
 */
export type ImageCropperStatus = 'empty' | 'loading' | 'loaded' | 'error';

/**
 * A rectangle.
 * @group Interface
 */
export interface ImageCropperRect {
    /**
     * Distance from the left edge.
     */
    x: number;
    /**
     * Distance from the top edge.
     */
    y: number;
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
 * The cropped area, in pixels of the source image after its rotation and flip: with no rotation, plain pixels of the source image. When the image is rotated, the coordinates are relative to the bounding box of the rotated image.
 * @group Interface
 */
export interface ImageCropperCrop extends ImageCropperRect {
    /**
     * The same area as percentages of the rotated image, from 0 to 100. Always present on the crops the component emits, ignored when the crop is set from outside.
     */
    percentages?: ImageCropperRect;
}

/**
 * Minimum or maximum size of the cropped area, in pixels of the source image.
 * @group Interface
 */
export interface ImageCropperSize {
    /**
     * Width in pixels of the source image.
     */
    width?: number;
    /**
     * Height in pixels of the source image.
     */
    height?: number;
}

/**
 * Options of the cropped image.
 * @see {@link ImageCropper.getCroppedImage}
 * @group Interface
 */
export interface ImageCropperOutputOptions {
    /**
     * Mime type of the image, such as `image/jpeg` or `image/webp`.
     * @defaultValue 'image/png'
     */
    type?: string;
    /**
     * Quality of a lossy type, from 0 to 1.
     */
    quality?: number;
    /**
     * Width of the image in pixels. Without a height, the height follows the crop's aspect ratio. By default the cropped area keeps the resolution of the source image.
     */
    width?: number;
    /**
     * Height of the image in pixels. Without a width, the width follows the crop's aspect ratio.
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
     * Whether to cut the image to an ellipse, with transparent corners. Defaults to true with the round crop shape; use a type with transparency, such as `image/png` or `image/webp`.
     */
    round?: boolean;
    /**
     * Color painted behind the image, for instance `#ffffff` for a JPEG of a transparent PNG.
     */
    background?: string;
}

/**
 * Custom crop complete event, emitted when an interaction ends: the pointer is released, the wheel or the keyboard stops, or the zoom, rotation, flip or crop change from outside.
 * @see {@link ImageCropper.onCropComplete}
 * @group Events
 */
export interface ImageCropperCropCompleteEvent {
    /**
     * Cropped area in pixels of the rotated source image.
     */
    crop: ImageCropperRect;
    /**
     * Cropped area as percentages of the rotated source image.
     */
    percentages: ImageCropperRect;
    /**
     * Zoom of the image.
     */
    zoom: number;
    /**
     * Rotation of the image in degrees.
     */
    rotation: number;
    /**
     * Whether the image is flipped horizontally.
     */
    flipHorizontal: boolean;
    /**
     * Whether the image is flipped vertically.
     */
    flipVertical: boolean;
}

/**
 * Custom image load event.
 * @see {@link ImageCropper.onImageLoad}
 * @group Events
 */
export interface ImageCropperImageLoadEvent {
    /**
     * Width of the source image in pixels.
     */
    naturalWidth: number;
    /**
     * Height of the source image in pixels.
     */
    naturalHeight: number;
}

/**
 * Custom image error event.
 * @see {@link ImageCropper.onImageError}
 * @group Events
 */
export interface ImageCropperImageErrorEvent {
    /**
     * The source that could not be loaded.
     */
    src: ImageCropperSource;
    /**
     * Browser error event.
     */
    originalEvent: Event;
}

/**
 * Texts of the component, replaceable with the labels input or the `imageCropper` section of the translation. `{0}`, `{1}`... are replaced by values.
 * @group Interface
 */
export interface ImageCropperLabels {
    /**
     * Accessible name of the crop area, replaced by `ariaLabel`.
     */
    cropArea: string;
    /**
     * Role description of the crop area, read instead of "application".
     */
    roleDescription: string;
    /**
     * Instructions read with the crop area, linked with aria-describedby.
     */
    instructions: string;
    /**
     * Instructions added with a free aspect ratio.
     */
    resizeInstructions: string;
    /**
     * Announced when the crop area moves. {0} percent from the left, {1} percent from the top.
     */
    position: string;
    /**
     * Announced when the zoom changes. {0} zoom in percent.
     */
    zoom: string;
    /**
     * Announced when the rotation changes. `{count}` (or `{0}`) is the rotation in degrees, usually in an ICU plural such as `{count, plural, one {# degree} other {# degrees}}`.
     */
    rotation: string;
    /**
     * Announced when the crop area is resized. `{width}` (or `{0}`) and `{height}` (or `{1}`) are the size in pixels of the source image; the height usually picks the plural, such as `{height, plural, one {# pixel} other {# pixels}}`.
     */
    size: string;
    /**
     * Shown while the image loads.
     */
    loading: string;
    /**
     * Shown when the image can not be loaded.
     */
    error: string;
    /**
     * Shown without an image.
     */
    empty: string;
}

/**
 * Context of the error template.
 * @group Interface
 */
export interface ImageCropperErrorTemplateContext {
    /**
     * The source that could not be loaded.
     */
    $implicit: ImageCropperSource;
    /**
     * Loads the source again.
     */
    reload: () => void;
}

/**
 * Defines valid templates in ImageCropper.
 * @group Templates
 */
export interface ImageCropperTemplates {
    /**
     * Custom content shown while the image loads.
     */
    loading(): TemplateRef<void>;
    /**
     * Custom content shown when the image can not be loaded.
     * @param {ImageCropperErrorTemplateContext} context - error context.
     */
    error(context: ImageCropperErrorTemplateContext): TemplateRef<ImageCropperErrorTemplateContext>;
    /**
     * Custom content shown without an image.
     */
    empty(): TemplateRef<void>;
}
