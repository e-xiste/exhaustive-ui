import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, effect, ElementRef, inject, input, model, NgModule, numberAttribute, output, signal, TemplateRef, untracked, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { ExclamationTriangleIcon, SpinnerIcon } from '@exhaustive-ui/core/icons';
import type {
    ImageCropperCrop,
    ImageCropperCropCompleteEvent,
    ImageCropperErrorTemplateContext,
    ImageCropperImageErrorEvent,
    ImageCropperImageLoadEvent,
    ImageCropperLabels,
    ImageCropperOutputOptions,
    ImageCropperPassThrough,
    ImageCropperRect,
    ImageCropperShape,
    ImageCropperSize,
    ImageCropperSource,
    ImageCropperStatus
} from '@exhaustive-ui/core/types/imagecropper';
import { uuid } from '@exhaustive-ui/utils';
import { ImageCropperStyle } from './style/imagecropperstyle';

/**
 * Default texts of ImageCropper.
 * @group Constants
 */
export const IMAGECROPPER_DEFAULT_LABELS: ImageCropperLabels = {
    cropArea: 'Crop area',
    roleDescription: 'image cropper',
    instructions: 'The arrow keys move the crop area over the image, further with Shift. Plus and minus, or Page Up and Page Down, zoom; Home and End zoom out and in fully. The left and right square brackets rotate the image.',
    resizeInstructions: 'Alt with an arrow key resizes the crop area.',
    position: 'Crop area at {0}% from the left and {1}% from the top',
    zoom: 'Zoom {0}%',
    rotation: 'Rotation {count, plural, one {# degree} other {# degrees}}',
    size: 'Crop area {width} by {height, plural, one {# pixel} other {# pixels}}',
    loading: 'Loading the image',
    error: 'The image could not be loaded',
    empty: 'No image'
};

type Point = { x: number; y: number };
type Size = { width: number; height: number };
type Media = Size & { scale: number };
type Area = { crop: ImageCropperRect; percentages: ImageCropperRect };

const DEG = Math.PI / 180;

/**
 * Smallest side of the crop area on screen, in CSS pixels.
 */
const MIN_BOX = 24;

const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.replace(`{${index}}`, String(value)), text);

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const round = (value: number, digits = 0) => {
    const factor = 10 ** digits;
    return Math.round(value * factor) / factor;
};

/**
 * Angle in degrees, between -180 (excluded) and 180.
 */
const normalizeAngle = (degrees: number) => {
    let angle = degrees % 360;
    if (angle > 180) angle -= 360;
    if (angle <= -180) angle += 360;
    return angle === 0 ? 0 : angle;
};

const HANDLES = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;

type Handle = (typeof HANDLES)[number];

/**
 * ImageCropper crops an image with a fixed crop area over an image that moves, zooms and rotates underneath, with the pointer, the touch screen or the keyboard, and gives the cropped image as a Blob.
 * @group Components
 */
@Component({
    selector: 'p-image-cropper, p-imagecropper',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, SpinnerIcon, ExclamationTriangleIcon],
    template: `
        <div
            #viewport
            [class]="cx('viewport')"
            (pointerdown)="onPointerDown($event)"
            (pointermove)="onPointerMove($event)"
            (pointerup)="onPointerUp($event)"
            (pointercancel)="onPointerUp($event)"
            (lostpointercapture)="onPointerUp($event)"
            (wheel)="onWheel($event)"
            [pBind]="ptm('viewport')"
        >
            @if (imageUrl()) {
                <img
                    #image
                    [class]="cx('image')"
                    [attr.src]="imageUrl()"
                    [attr.alt]="alt()"
                    [attr.crossorigin]="crossOrigin() || undefined"
                    draggable="false"
                    [style.width.px]="media()?.width"
                    [style.height.px]="media()?.height"
                    [style.transform]="imageTransform()"
                    [style.visibility]="status() === 'loaded' ? undefined : 'hidden'"
                    (load)="onImageLoaded()"
                    (error)="onImageFailed($event)"
                    [pBind]="ptm('image')"
                />
            }
            @if (status() === 'loaded' && box(); as cropBox) {
                <div
                    #cropArea
                    [class]="cx('cropArea')"
                    role="application"
                    [attr.tabindex]="disabled() ? -1 : 0"
                    [attr.aria-label]="ariaLabelledBy() ? undefined : ariaLabel() || labelOf('cropArea')"
                    [attr.aria-labelledby]="ariaLabelledBy()"
                    [attr.aria-roledescription]="labelOf('roleDescription')"
                    [attr.aria-describedby]="uid + '_instructions'"
                    [attr.aria-disabled]="disabled() || undefined"
                    [style.width.px]="cropBox.width"
                    [style.height.px]="cropBox.height"
                    (keydown)="onKeyDown($event)"
                    [pBind]="ptm('cropArea')"
                >
                    @if (showGrid()) {
                        <div [class]="cx('grid')" aria-hidden="true" [pBind]="ptm('grid')">
                            @for (line of gridLines; track line) {
                                <span [class]="cx('gridLine')" [attr.data-p-line]="line" [pBind]="ptm('gridLine')"></span>
                            }
                        </div>
                    }
                    @if (isFree() && !disabled()) {
                        @for (handle of handles; track handle) {
                            <span [class]="cx('handle')" [attr.data-p-handle]="handle" aria-hidden="true" [pBind]="ptm('handle')"></span>
                        }
                    }
                </div>
            }
            @switch (status()) {
                @case ('loading') {
                    <div [class]="cx('loading')" role="status" [pBind]="ptm('loading')">
                        @if (loadingTemplate()) {
                            <ng-container *ngTemplateOutlet="loadingTemplate()!" />
                        } @else {
                            <svg data-p-icon="spinner" [spin]="true" [class]="cx('loadingIcon')" aria-hidden="true" [pBind]="ptm('loadingIcon')" />
                            <span>{{ labelOf('loading') }}</span>
                        }
                    </div>
                }
                @case ('error') {
                    <div [class]="cx('error')" role="alert" [pBind]="ptm('error')">
                        @if (errorTemplate()) {
                            <ng-container *ngTemplateOutlet="errorTemplate()!; context: errorContext()" />
                        } @else {
                            <svg data-p-icon="exclamation-triangle" [class]="cx('errorIcon')" aria-hidden="true" [pBind]="ptm('errorIcon')" />
                            <span>{{ labelOf('error') }}</span>
                        }
                    </div>
                }
                @case ('empty') {
                    <div [class]="cx('empty')" [pBind]="ptm('empty')">
                        @if (emptyTemplate()) {
                            <ng-container *ngTemplateOutlet="emptyTemplate()!" />
                        } @else {
                            <span>{{ labelOf('empty') }}</span>
                        }
                    </div>
                }
            }
        </div>
        <span class="p-hidden-accessible" [attr.id]="uid + '_instructions'">{{ instructions() }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [ImageCropperStyle, { provide: PARENT_INSTANCE, useExisting: ImageCropper }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class ImageCropper extends BaseComponent<ImageCropperPassThrough> {
    componentName = 'ImageCropper';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(ImageCropperStyle);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // a new source: revoke the previous object URL and load the new one
        effect(() => {
            const src = this.src();
            untracked(() => this.loadSource(src));
        });

        // keeps the zoom and rotation models, and the position, within the limits that keep the crop area covered
        effect(() => {
            const zoom = this.zoom();
            const effectiveZoom = this.effectiveZoom();
            const position = this.position();
            const effectivePosition = this.effectivePosition();
            untracked(() => {
                if (this.status() !== 'loaded' || !this.media()) return;
                if (zoom !== effectiveZoom && !(Math.abs(zoom - effectiveZoom) < 1e-9)) {
                    this.zoom.set(effectiveZoom);
                }
                if (Math.abs(position.x - effectivePosition.x) > 1e-6 || Math.abs(position.y - effectivePosition.y) > 1e-6) {
                    this.position.set(effectivePosition);
                }
            });
        });

        // a crop set from outside moves and zooms the image to show it
        effect(() => {
            const crop = this.crop();
            untracked(() => {
                if (!crop || crop === this.lastEmitted) return;
                if (this.status() === 'loaded' && this.media()) {
                    this.applyCrop(crop);
                }
            });
        });

        // emits the crop on every change, and the crop complete event once the changes stop
        effect(() => {
            const area = this.area();
            this.flipHorizontal();
            this.flipVertical();
            untracked(() => {
                if (!area) return;
                const crop: ImageCropperCrop = { ...this.roundedCrop(area), percentages: this.roundedPercentages(area) };
                if (!this.sameCrop(crop, this.crop())) {
                    this.lastEmitted = crop;
                    this.crop.set(crop);
                }
                if (!this.interacting) {
                    this.scheduleComplete();
                }
            });
        });
    }

    onAfterViewInit() {
        if (!isPlatformBrowser(this.platformId)) return;
        const viewport = this.viewportViewChild()?.nativeElement;
        if (viewport && typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => this.measure());
            this.resizeObserver.observe(viewport);
        }
        // an image restored by hydration may have loaded before the listeners
        const image = this.imageViewChild()?.nativeElement;
        if (image?.complete && image.naturalWidth && this.status() === 'loading') {
            this.onImageLoaded();
        }
    }

    onDestroy() {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        this.revokeObjectUrl();
        this.clearTimers();
    }

    /******************** Inputs ********************/

    /**
     * Image to crop: an URL, a File or a Blob. The object URL of a File or a Blob is revoked when the source changes and when the component is destroyed.
     * @group Props
     */
    readonly src = input<ImageCropperSource>();
    /**
     * Width divided by height of the crop area, such as `1` or `16 / 9`. `'free'` lets the crop area be resized with handles and with Alt and the arrow keys.
     * @defaultValue 4 / 3
     * @group Props
     */
    readonly aspectRatio = input<number | 'free'>(4 / 3);
    /**
     * Shape of the crop area. A round crop area with an aspect ratio other than 1 is an ellipse.
     * @defaultValue 'rect'
     * @group Props
     */
    readonly cropShape = input<ImageCropperShape>('rect');
    /**
     * Whether to show the rule of thirds grid inside the crop area.
     * @defaultValue true
     * @group Props
     */
    readonly showGrid = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Space kept between the crop area and the edges of the component, in pixels.
     * @defaultValue 16
     * @group Props
     */
    readonly cropPadding = input<number, unknown>(16, { transform: numberAttribute });
    /**
     * Zoom of the image. 1 fits the image in the component. It can be bound two-way with `[(zoom)]`.
     * @defaultValue 1
     * @group Props
     */
    readonly zoom = model<number>(1);
    /**
     * Smallest zoom. The zoom also never goes below what keeps the crop area covered by the image.
     * @defaultValue 1
     * @group Props
     */
    readonly minZoom = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Largest zoom.
     * @defaultValue 3
     * @group Props
     */
    readonly maxZoom = input<number, unknown>(3, { transform: numberAttribute });
    /**
     * Zoom added or removed by the plus and minus keys.
     * @defaultValue 0.1
     * @group Props
     */
    readonly zoomStep = input<number, unknown>(0.1, { transform: numberAttribute });
    /**
     * Speed of the wheel zoom; 2 zooms twice as fast.
     * @defaultValue 1
     * @group Props
     */
    readonly zoomSpeed = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Whether the mouse wheel and the touchpad zoom the image.
     * @defaultValue true
     * @group Props
     */
    readonly zoomWithScroll = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Rotation of the image in degrees, clockwise. It can be bound two-way with `[(rotation)]`.
     * @defaultValue 0
     * @group Props
     */
    readonly rotation = model<number>(0);
    /**
     * Degrees added or removed by the square bracket keys.
     * @defaultValue 90
     * @group Props
     */
    readonly rotationStep = input<number, unknown>(90, { transform: numberAttribute });
    /**
     * Whether the image is flipped horizontally, as in a mirror.
     * @defaultValue false
     * @group Props
     */
    readonly flipHorizontal = model<boolean>(false);
    /**
     * Whether the image is flipped vertically.
     * @defaultValue false
     * @group Props
     */
    readonly flipVertical = model<boolean>(false);
    /**
     * Cropped area in pixels of the rotated source image, with its percentages. The component updates it on every change; set it to show a given area, for instance a crop saved earlier.
     * @group Props
     */
    readonly crop = model<ImageCropperCrop | null | undefined>(undefined);
    /**
     * Smallest cropped area in pixels of the source image: it limits the zoom, and the resizing with a free aspect ratio.
     * @group Props
     */
    readonly minCropSize = input<ImageCropperSize | undefined>();
    /**
     * Largest cropped area in pixels of the source image: it limits the zoom out, and the resizing with a free aspect ratio.
     * @group Props
     */
    readonly maxCropSize = input<ImageCropperSize | undefined>();
    /**
     * Whether the image always covers the crop area. When false, the image can be moved and zoomed out freely and the cropped image has transparent parts.
     * @defaultValue true
     * @group Props
     */
    readonly restrictPosition = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Distance in pixels that the arrow keys move the crop area; ten times further with Shift.
     * @defaultValue 8
     * @group Props
     */
    readonly keyboardStep = input<number, unknown>(8, { transform: numberAttribute });
    /**
     * Whether the image can not be moved, zoomed or rotated by the user.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Alternative text of the image.
     * @defaultValue ''
     * @group Props
     */
    readonly alt = input<string>('');
    /**
     * CORS setting of the image. A remote image needs `anonymous` and the CORS headers of its server for `getCroppedImage` to read its pixels.
     * @group Props
     */
    readonly crossOrigin = input<'anonymous' | 'use-credentials' | undefined>();
    /**
     * Texts of the component, merged with the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<ImageCropperLabels> | undefined>();
    /**
     * Accessible name of the crop area.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the crop area.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when an interaction ends: the pointer is released, the wheel or the keyboard stops, or the zoom, rotation, flip or crop change from outside. Also emitted once the image is loaded.
     * @param {ImageCropperCropCompleteEvent} event - Custom crop complete event.
     * @group Emits
     */
    readonly onCropComplete = output<ImageCropperCropCompleteEvent>();
    /**
     * Callback to invoke when the image is loaded.
     * @param {ImageCropperImageLoadEvent} event - Custom image load event.
     * @group Emits
     */
    readonly onImageLoad = output<ImageCropperImageLoadEvent>();
    /**
     * Callback to invoke when the image can not be loaded.
     * @param {ImageCropperImageErrorEvent} event - Custom image error event.
     * @group Emits
     */
    readonly onImageError = output<ImageCropperImageErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom content shown while the image loads.
     * @group Templates
     */
    readonly loadingTemplate = contentChild<TemplateRef<void>>('loading', { descendants: false });
    /**
     * Custom content shown when the image can not be loaded.
     * @param {ImageCropperErrorTemplateContext} context - error context.
     * @group Templates
     */
    readonly errorTemplate = contentChild<TemplateRef<ImageCropperErrorTemplateContext>>('error', { descendants: false });
    /**
     * Custom content shown without an image.
     * @group Templates
     */
    readonly emptyTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });

    /******************** State ********************/

    readonly status = signal<ImageCropperStatus>('empty');

    readonly imageUrl = signal<string | undefined>(undefined);

    readonly natural = signal<Size | null>(null);

    readonly container = signal<Size | null>(null);

    /**
     * Offset of the center of the image from the center of the crop area, in CSS pixels.
     */
    readonly position = signal<Point>({ x: 0, y: 0 });

    /**
     * Size of the crop area set by the user with a free aspect ratio.
     */
    readonly freeBox = signal<Size | null>(null);

    readonly dragging = signal(false);

    readonly animating = signal(false);

    readonly announcement = signal('');

    readonly viewportViewChild = viewChild<ElementRef<HTMLElement>>('viewport');

    readonly imageViewChild = viewChild<ElementRef<HTMLImageElement>>('image');

    readonly cropAreaViewChild = viewChild<ElementRef<HTMLElement>>('cropArea');

    readonly uid = uuid('pn_id_');

    readonly handles = HANDLES;

    readonly gridLines = ['v1', 'v2', 'h1', 'h2'];

    /**
     * Texts of the component: the labels input, then the `imageCropper` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<ImageCropperLabels>('imageCropper', IMAGECROPPER_DEFAULT_LABELS, this.labels);

    /** Locale of the plural rules of the announcements. */
    private readonly locale = injectLocale();

    readonly isFree = computed(() => {
        const ratio = this.aspectRatio();
        return ratio === 'free' || !(typeof ratio === 'number' && ratio > 0);
    });

    readonly instructions = computed(() => (this.isFree() ? `${this.labelOf('instructions')} ${this.labelOf('resizeInstructions')}` : this.labelOf('instructions')));

    /**
     * Whether the rotation, rounded to a quarter turn, swaps the width and the height of the image.
     */
    readonly quarterTurned = computed(() => Math.abs(Math.round((this.rotation() || 0) / 90)) % 2 === 1);

    /**
     * Size of the image on screen at zoom 1: it fits in the component, rotated to the nearest quarter turn.
     */
    readonly media = computed<Media | null>(() => {
        const natural = this.natural();
        const container = this.container();
        if (!natural || !container || !container.width || !container.height || !natural.width || !natural.height) return null;
        const turned = this.quarterTurned();
        const width = turned ? natural.height : natural.width;
        const height = turned ? natural.width : natural.height;
        const scale = Math.min(container.width / width, container.height / height);
        return { width: natural.width * scale, height: natural.height * scale, scale };
    });

    /**
     * Largest crop area: the image at zoom 1, inside the padding of the component.
     */
    readonly available = computed<Size | null>(() => {
        const media = this.media();
        const container = this.container();
        if (!media || !container) return null;
        const turned = this.quarterTurned();
        const padding = Math.max(0, this.cropPadding() || 0);
        const width = Math.min(turned ? media.height : media.width, container.width - 2 * padding);
        const height = Math.min(turned ? media.width : media.height, container.height - 2 * padding);
        return { width: Math.max(1, width), height: Math.max(1, height) };
    });

    /**
     * Size of the crop area on screen.
     */
    readonly box = computed<Size | null>(() => {
        const available = this.available();
        if (!available) return null;
        if (this.isFree()) {
            const free = this.freeBox();
            if (free) {
                return {
                    width: clamp(free.width, Math.min(MIN_BOX, available.width), available.width),
                    height: clamp(free.height, Math.min(MIN_BOX, available.height), available.height)
                };
            }
            return { width: available.width * 0.8, height: available.height * 0.8 };
        }
        const ratio = this.aspectRatio() as number;
        return available.width / available.height > ratio ? { width: available.height * ratio, height: available.height } : { width: available.width, height: available.width / ratio };
    });

    /**
     * Limits of the zoom: the inputs, the crop sizes, and the zoom that keeps the crop area covered.
     */
    readonly zoomBounds = computed(() => {
        let min = this.minZoom() > 0 ? this.minZoom() : 1;
        let max = this.maxZoom() > 0 ? this.maxZoom() : min;
        const media = this.media();
        const box = this.box();
        if (media && box) {
            const minSize = this.minCropSize();
            const maxSize = this.maxCropSize();
            if (maxSize?.width) min = Math.max(min, box.width / (media.scale * maxSize.width));
            if (maxSize?.height) min = Math.max(min, box.height / (media.scale * maxSize.height));
            if (minSize?.width) max = Math.min(max, box.width / (media.scale * minSize.width));
            if (minSize?.height) max = Math.min(max, box.height / (media.scale * minSize.height));
            if (this.restrictPosition()) {
                min = Math.max(min, this.coverZoom(box, media));
            }
        }
        return { min, max: Math.max(min, max) };
    });

    readonly effectiveZoom = computed(() => {
        const zoom = this.zoom();
        const { min, max } = this.zoomBounds();
        return clamp(typeof zoom === 'number' && !isNaN(zoom) ? zoom : min, min, max);
    });

    readonly effectivePosition = computed(() => this.clampPosition(this.position(), this.effectiveZoom()));

    /**
     * The cropped area, unrounded.
     */
    readonly area = computed<Area | null>(() => {
        if (this.status() !== 'loaded') return null;
        const media = this.media();
        const box = this.box();
        const natural = this.natural();
        if (!media || !box || !natural) return null;
        const zoom = this.effectiveZoom();
        const position = this.effectivePosition();
        const { cos, sin } = this.angle();
        const unit = media.scale * zoom;
        const rotatedWidth = natural.width * cos + natural.height * sin;
        const rotatedHeight = natural.width * sin + natural.height * cos;
        const width = box.width / unit;
        const height = box.height / unit;
        const x = rotatedWidth / 2 - position.x / unit - width / 2;
        const y = rotatedHeight / 2 - position.y / unit - height / 2;
        return {
            crop: { x, y, width, height },
            percentages: { x: (x / rotatedWidth) * 100, y: (y / rotatedHeight) * 100, width: (width / rotatedWidth) * 100, height: (height / rotatedHeight) * 100 }
        };
    });

    readonly imageTransform = computed(() => {
        if (this.status() !== 'loaded') return 'translate(-50%, -50%)';
        const position = this.effectivePosition();
        const zoom = this.effectiveZoom();
        const scaleX = zoom * (this.flipHorizontal() ? -1 : 1);
        const scaleY = zoom * (this.flipVertical() ? -1 : 1);
        return `translate(-50%, -50%) translate(${position.x}px, ${position.y}px) rotate(${this.rotation() || 0}deg) scale(${scaleX}, ${scaleY})`;
    });

    readonly errorContext = computed<ImageCropperErrorTemplateContext>(() => ({ $implicit: this.src(), reload: () => this.reload() }));

    readonly dataP = computed(() =>
        this.cn({
            [this.status()]: true,
            round: this.cropShape() === 'round',
            free: this.isFree(),
            disabled: this.disabled(),
            dragging: this.dragging()
        })
    );

    private objectUrl?: string;

    private resizeObserver?: ResizeObserver;

    private lastEmitted: ImageCropperCrop | null = null;

    private lastCompleted = '';

    private interacting = false;

    private completeTimer?: ReturnType<typeof setTimeout>;

    private wheelTimer?: ReturnType<typeof setTimeout>;

    private pointers = new Map<number, Point>();

    private gesture: { position: Point; zoom: number; center: Point; distance: number } | null = null;

    private resizing: { pointerId: number; handle: Handle; start: Point; box: Size } | null = null;

    private announceToggle = false;

    /******************** Public methods ********************/

    /**
     * Draws the cropped area on a canvas, with its rotation and flip, and gives it as a Blob. Browser only; it rejects without a loaded image, and for a remote image that is not served with CORS.
     * @param {ImageCropperOutputOptions} options - Type, quality and size of the image.
     * @returns {Promise<Blob>} The cropped image.
     * @group Method
     */
    getCroppedImage(options: ImageCropperOutputOptions = {}): Promise<Blob> {
        return new Promise<Blob>((resolve, reject) => {
            try {
                const canvas = this.renderCanvas(options);
                canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('ImageCropper: the cropped image could not be created.'))), options.type || 'image/png', options.quality);
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Same as `getCroppedImage`, as a data URL, for instance for the `src` of an image.
     * @param {ImageCropperOutputOptions} options - Type, quality and size of the image.
     * @returns {Promise<string>} The cropped image as a data URL.
     * @group Method
     */
    getCroppedDataUrl(options: ImageCropperOutputOptions = {}): Promise<string> {
        try {
            return Promise.resolve(this.renderCanvas(options).toDataURL(options.type || 'image/png', options.quality));
        } catch (error) {
            return Promise.reject(error);
        }
    }

    /**
     * Rotates the image by the given degrees, clockwise; the rotation stays between -180 and 180.
     * @param {number} degrees - Degrees to add, negative to rotate counterclockwise.
     * @group Method
     */
    rotate(degrees: number) {
        this.animating.set(true);
        this.rotation.set(normalizeAngle((this.rotation() || 0) + degrees));
    }

    /**
     * Centers the image, sets the zoom to its minimum, removes the rotation and the flips, and gives the crop area its initial size.
     * @group Method
     */
    reset() {
        this.animating.set(true);
        this.freeBox.set(null);
        this.rotation.set(0);
        this.flipHorizontal.set(false);
        this.flipVertical.set(false);
        this.zoom.set(this.minZoom() > 0 ? this.minZoom() : 1);
        this.position.set({ x: 0, y: 0 });
    }

    /**
     * Loads the source again, for instance after an error.
     * @group Method
     */
    reload() {
        this.loadSource(this.src(), true);
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof ImageCropperLabels): string {
        return this.mergedLabels()[key];
    }

    /******************** Image loading ********************/

    private loadSource(src: ImageCropperSource, force = false) {
        this.revokeObjectUrl();
        this.natural.set(null);
        this.position.set({ x: 0, y: 0 });
        this.freeBox.set(null);
        this.lastCompleted = '';
        this.endInteraction(false);
        if (!src) {
            this.imageUrl.set(undefined);
            this.status.set('empty');
            return;
        }
        this.status.set('loading');
        if (typeof src === 'string') {
            if (force && this.imageUrl() === src) {
                // the same address is rendered again to retry it
                this.imageUrl.set(undefined);
                queueMicrotask(() => this.imageUrl.set(src));
                return;
            }
            this.imageUrl.set(src);
            return;
        }
        if (isPlatformBrowser(this.platformId) && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            this.objectUrl = URL.createObjectURL(src);
            this.imageUrl.set(this.objectUrl);
        } else {
            this.imageUrl.set(undefined);
        }
    }

    private revokeObjectUrl() {
        if (this.objectUrl) {
            URL.revokeObjectURL(this.objectUrl);
            this.objectUrl = undefined;
        }
    }

    onImageLoaded() {
        const image = this.imageViewChild()?.nativeElement;
        if (!image || !image.naturalWidth || !image.naturalHeight) return;
        this.measure(false);
        this.natural.set({ width: image.naturalWidth, height: image.naturalHeight });
        this.status.set('loaded');
        const crop = this.crop();
        if (crop && crop !== this.lastEmitted) {
            this.applyCrop(crop);
        }
        this.onImageLoad.emit({ naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight });
    }

    onImageFailed(event: Event) {
        if (this.status() === 'empty') return;
        this.natural.set(null);
        this.status.set('error');
        this.onImageError.emit({ src: this.src(), originalEvent: event });
    }

    /******************** Geometry ********************/

    private measure(keepCrop = true) {
        const viewport = this.viewportViewChild()?.nativeElement;
        if (!viewport) return;
        const size = { width: viewport.clientWidth, height: viewport.clientHeight };
        const current = this.container();
        if (current && current.width === size.width && current.height === size.height) return;
        // the crop stays on the same pixels of the image when the component is resized
        const area = keepCrop ? this.area() : null;
        this.container.set(size);
        if (area) {
            this.applyCrop(area.crop);
        }
    }

    private angle() {
        const radians = (this.rotation() || 0) * DEG;
        return { radians, cos: Math.abs(Math.cos(radians)), sin: Math.abs(Math.sin(radians)) };
    }

    /**
     * Smallest zoom at which the rotated image covers the crop area.
     */
    private coverZoom(box: Size, media: Media) {
        const { cos, sin } = this.angle();
        return Math.max((box.width * cos + box.height * sin) / media.width, (box.width * sin + box.height * cos) / media.height);
    }

    private clampPosition(position: Point, zoom: number): Point {
        const media = this.media();
        const box = this.box();
        if (!media || !box || !this.restrictPosition()) return position;
        const radians = (this.rotation() || 0) * DEG;
        const cos = Math.cos(radians);
        const sin = Math.sin(radians);
        // in the frame of the image, the crop area must stay within its half sizes
        const ux = position.x * cos + position.y * sin;
        const uy = -position.x * sin + position.y * cos;
        const extentX = (box.width * Math.abs(cos) + box.height * Math.abs(sin)) / 2;
        const extentY = (box.width * Math.abs(sin) + box.height * Math.abs(cos)) / 2;
        const limitX = Math.max(0, (zoom * media.width) / 2 - extentX);
        const limitY = Math.max(0, (zoom * media.height) / 2 - extentY);
        const cx = clamp(ux, -limitX, limitX);
        const cy = clamp(uy, -limitY, limitY);
        if (cx === ux && cy === uy) return position;
        return { x: cx * cos - cy * sin, y: cx * sin + cy * cos };
    }

    /**
     * Limits of the crop area size with a free aspect ratio, at the given zoom.
     */
    private boxLimits(zoom: number, other: Size) {
        const media = this.media()!;
        const available = this.available()!;
        const unit = media.scale * zoom;
        const minSize = this.minCropSize();
        const maxSize = this.maxCropSize();
        const { cos, sin } = this.angle();
        let maxWidth = available.width;
        let maxHeight = available.height;
        if (maxSize?.width) maxWidth = Math.min(maxWidth, maxSize.width * unit);
        if (maxSize?.height) maxHeight = Math.min(maxHeight, maxSize.height * unit);
        if (this.restrictPosition()) {
            // the crop area can not grow beyond the image at this zoom
            if (cos > 1e-6) {
                maxWidth = Math.min(maxWidth, (zoom * media.width - other.height * sin) / cos);
                maxHeight = Math.min(maxHeight, (zoom * media.height - other.width * sin) / cos);
            }
            if (sin > 1e-6) {
                maxWidth = Math.min(maxWidth, (zoom * media.height - other.height * cos) / sin);
                maxHeight = Math.min(maxHeight, (zoom * media.width - other.width * cos) / sin);
            }
        }
        const minWidth = Math.max(Math.min(MIN_BOX, available.width), (minSize?.width ?? 0) * unit);
        const minHeight = Math.max(Math.min(MIN_BOX, available.height), (minSize?.height ?? 0) * unit);
        return { minWidth, minHeight, maxWidth: Math.max(minWidth, maxWidth), maxHeight: Math.max(minHeight, maxHeight) };
    }

    private resizeBox(width: number, height: number) {
        const box = this.box();
        if (!box) return;
        const zoom = this.effectiveZoom();
        const widthLimits = this.boxLimits(zoom, { width: box.width, height: box.height });
        const nextWidth = clamp(width, widthLimits.minWidth, widthLimits.maxWidth);
        const heightLimits = this.boxLimits(zoom, { width: nextWidth, height: box.height });
        const nextHeight = clamp(height, heightLimits.minHeight, heightLimits.maxHeight);
        this.freeBox.set({ width: nextWidth, height: nextHeight });
    }

    private applyCrop(crop: ImageCropperRect) {
        const media = this.media();
        const natural = this.natural();
        if (!media || !natural || !(crop.width > 0) || !(crop.height > 0)) return;
        if (this.isFree()) {
            const available = this.available()!;
            const ratio = crop.width / crop.height;
            this.freeBox.set(available.width / available.height > ratio ? { width: available.height * ratio, height: available.height } : { width: available.width, height: available.width / ratio });
        }
        const box = this.box()!;
        const { min, max } = this.zoomBounds();
        const zoom = clamp(box.width / (crop.width * media.scale), min, max);
        this.zoom.set(zoom);
        const unit = media.scale * this.effectiveZoom();
        const { cos, sin } = this.angle();
        const rotatedWidth = natural.width * cos + natural.height * sin;
        const rotatedHeight = natural.width * sin + natural.height * cos;
        this.position.set({ x: (rotatedWidth / 2 - crop.x - crop.width / 2) * unit, y: (rotatedHeight / 2 - crop.y - crop.height / 2) * unit });
    }

    private zoomAt(point: Point, target: number) {
        const zoom = this.effectiveZoom();
        const { min, max } = this.zoomBounds();
        const next = clamp(target, min, max);
        const ratio = next / zoom;
        const position = this.effectivePosition();
        this.zoom.set(next);
        this.position.set({ x: point.x - (point.x - position.x) * ratio, y: point.y - (point.y - position.y) * ratio });
    }

    private relativePoint(event: { clientX: number; clientY: number }): Point {
        const rect = this.viewportViewChild()!.nativeElement.getBoundingClientRect();
        return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 };
    }

    private canInteract() {
        return this.status() === 'loaded' && !this.disabled() && !!this.media();
    }

    /******************** Pointer ********************/

    onPointerDown(event: PointerEvent) {
        if (!this.canInteract() || (event.pointerType === 'mouse' && event.button !== 0)) return;
        const viewport = this.viewportViewChild()!.nativeElement;
        try {
            viewport.setPointerCapture?.(event.pointerId);
        } catch {
            // a synthetic pointer can not be captured
        }
        event.preventDefault();
        this.cropAreaViewChild()?.nativeElement.focus({ preventScroll: true });
        this.animating.set(false);
        this.interacting = true;
        this.dragging.set(true);
        const handle = (event.target as Element | null)?.closest?.('[data-p-handle]')?.getAttribute('data-p-handle') as Handle | null;
        if (handle && this.isFree() && !this.resizing && this.pointers.size === 0) {
            this.resizing = { pointerId: event.pointerId, handle, start: this.relativePoint(event), box: { ...this.box()! } };
            return;
        }
        this.pointers.set(event.pointerId, this.relativePoint(event));
        this.startGesture();
    }

    onPointerMove(event: PointerEvent) {
        if (this.resizing && this.resizing.pointerId === event.pointerId) {
            const { handle, start, box } = this.resizing;
            const point = this.relativePoint(event);
            const dx = point.x - start.x;
            const dy = point.y - start.y;
            // the crop area stays centered, so it grows on both sides
            const width = handle.includes('e') ? box.width + 2 * dx : handle.includes('w') ? box.width - 2 * dx : box.width;
            const height = handle.includes('s') ? box.height + 2 * dy : handle.includes('n') ? box.height - 2 * dy : box.height;
            this.resizeBox(width, height);
            return;
        }
        if (!this.pointers.has(event.pointerId) || !this.gesture) return;
        this.pointers.set(event.pointerId, this.relativePoint(event));
        const points = Array.from(this.pointers.values());
        const center = this.centerOf(points);
        const gesture = this.gesture;
        if (points.length > 1 && gesture.distance > 0) {
            const { min, max } = this.zoomBounds();
            const zoom = clamp((gesture.zoom * this.distanceOf(points)) / gesture.distance, min, max);
            const ratio = zoom / gesture.zoom;
            this.zoom.set(zoom);
            this.position.set({ x: center.x - (gesture.center.x - gesture.position.x) * ratio, y: center.y - (gesture.center.y - gesture.position.y) * ratio });
        } else {
            this.position.set({ x: gesture.position.x + center.x - gesture.center.x, y: gesture.position.y + center.y - gesture.center.y });
        }
    }

    onPointerUp(event: PointerEvent) {
        if (this.resizing && this.resizing.pointerId === event.pointerId) {
            this.resizing = null;
            this.endInteraction(true);
            return;
        }
        if (!this.pointers.delete(event.pointerId)) return;
        if (this.pointers.size) {
            this.startGesture();
        } else {
            this.endInteraction(true);
        }
    }

    onWheel(event: WheelEvent) {
        if (!this.canInteract() || !this.zoomWithScroll()) return;
        event.preventDefault();
        const speed = (event.deltaMode === 1 ? 0.05 : event.deltaMode === 2 ? 1 : 0.002) * (this.zoomSpeed() || 1);
        this.animating.set(false);
        this.interacting = true;
        this.zoomAt(this.relativePoint(event), this.effectiveZoom() * Math.exp(-event.deltaY * speed));
        clearTimeout(this.wheelTimer);
        this.wheelTimer = setTimeout(() => this.endInteraction(true), 250);
    }

    private startGesture() {
        const points = Array.from(this.pointers.values());
        this.gesture = {
            position: this.effectivePosition(),
            zoom: this.effectiveZoom(),
            center: this.centerOf(points),
            distance: points.length > 1 ? this.distanceOf(points) : 0
        };
    }

    private centerOf(points: Point[]): Point {
        const sum = points.reduce((acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }), { x: 0, y: 0 });
        return { x: sum.x / points.length, y: sum.y / points.length };
    }

    private distanceOf(points: Point[]) {
        return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    }

    private endInteraction(complete: boolean) {
        this.pointers.clear();
        this.gesture = null;
        this.resizing = null;
        this.dragging.set(false);
        clearTimeout(this.wheelTimer);
        this.wheelTimer = undefined;
        const wasInteracting = this.interacting;
        this.interacting = false;
        if (complete && wasInteracting) {
            this.emitComplete();
        }
    }

    /******************** Keyboard ********************/

    onKeyDown(event: KeyboardEvent) {
        if (!this.canInteract() || event.ctrlKey || event.metaKey) return;
        const arrows: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };
        const arrow = arrows[event.key];
        const zoom = this.effectiveZoom();
        const { min, max } = this.zoomBounds();
        let message: string;
        if (arrow && event.altKey) {
            if (!this.isFree()) return;
            const box = this.box()!;
            const step = this.keyboardStep() * (event.shiftKey ? 10 : 1);
            // right and up grow the crop area, left and down shrink it
            this.resizeBox(box.width + arrow.x * 2 * step, box.height - arrow.y * 2 * step);
            message = this.sizeMessage();
        } else if (arrow) {
            const step = this.keyboardStep() * (event.shiftKey ? 10 : 1);
            const position = this.effectivePosition();
            // the crop area moves over the image: the image moves the other way
            this.position.set({ x: position.x - arrow.x * step, y: position.y - arrow.y * step });
            message = this.positionMessage();
        } else {
            switch (event.key) {
                case '+':
                case '=':
                case 'PageUp':
                    this.zoomAt({ x: 0, y: 0 }, zoom + (this.zoomStep() || 0.1));
                    break;
                case '-':
                case '_':
                case 'PageDown':
                    this.zoomAt({ x: 0, y: 0 }, zoom - (this.zoomStep() || 0.1));
                    break;
                case 'Home':
                    this.zoomAt({ x: 0, y: 0 }, min);
                    break;
                case 'End':
                    this.zoomAt({ x: 0, y: 0 }, max);
                    break;
                case '[':
                case '{':
                    this.rotate(-(event.key === '{' ? 1 : this.rotationStep() || 90));
                    break;
                case ']':
                case '}':
                    this.rotate(event.key === '}' ? 1 : this.rotationStep() || 90);
                    break;
                default:
                    return;
            }
            message =
                event.key === '[' || event.key === ']' || event.key === '{' || event.key === '}'
                    ? formatMessage(this.labelOf('rotation'), { 0: this.rotation(), count: this.rotation() }, this.locale())
                    : format(this.labelOf('zoom'), Math.round(this.effectiveZoom() * 100));
        }
        event.preventDefault();
        this.animating.set(true);
        this.announce(message);
        this.emitComplete();
    }

    private positionMessage() {
        const area = this.area();
        return area ? format(this.labelOf('position'), Math.round(area.percentages.x), Math.round(area.percentages.y)) : '';
    }

    private sizeMessage() {
        const area = this.area();
        if (!area) {
            return '';
        }
        const width = Math.round(area.crop.width);
        const height = Math.round(area.crop.height);
        return formatMessage(this.labelOf('size'), { 0: width, 1: height, width, height }, this.locale());
    }

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(this.announceToggle ? message : message + ' ');
    }

    /******************** Output ********************/

    private roundedCrop(area: Area): ImageCropperRect {
        return { x: Math.round(area.crop.x), y: Math.round(area.crop.y), width: Math.round(area.crop.width), height: Math.round(area.crop.height) };
    }

    private sameCrop(a: ImageCropperCrop, b: ImageCropperCrop | null | undefined) {
        if (!b || !a.percentages || !b.percentages) return false;
        const keys: (keyof ImageCropperRect)[] = ['x', 'y', 'width', 'height'];
        return keys.every((key) => a[key] === b[key] && a.percentages![key] === b.percentages![key]);
    }

    private scheduleComplete() {
        clearTimeout(this.completeTimer);
        if (!isPlatformBrowser(this.platformId)) return;
        this.completeTimer = setTimeout(() => {
            this.completeTimer = undefined;
            if (!this.interacting) this.emitComplete();
        }, 100);
    }

    private emitComplete() {
        clearTimeout(this.completeTimer);
        this.completeTimer = undefined;
        const area = this.area();
        if (!area) return;
        const event: ImageCropperCropCompleteEvent = {
            crop: this.roundedCrop(area),
            percentages: this.roundedPercentages(area),
            zoom: this.effectiveZoom(),
            rotation: this.rotation() || 0,
            flipHorizontal: !!this.flipHorizontal(),
            flipVertical: !!this.flipVertical()
        };
        const key = JSON.stringify(event);
        if (key === this.lastCompleted) return;
        this.lastCompleted = key;
        this.onCropComplete.emit(event);
    }

    private roundedPercentages(area: Area): ImageCropperRect {
        const { x, y, width, height } = area.percentages;
        return { x: round(x, 4), y: round(y, 4), width: round(width, 4), height: round(height, 4) };
    }

    private clearTimers() {
        clearTimeout(this.completeTimer);
        clearTimeout(this.wheelTimer);
        this.completeTimer = undefined;
        this.wheelTimer = undefined;
    }

    /**
     * Draws the cropped area on a new canvas.
     */
    private renderCanvas(options: ImageCropperOutputOptions): HTMLCanvasElement {
        const image = this.imageViewChild()?.nativeElement;
        const area = this.area();
        const box = this.box();
        const media = this.media();
        if (!isPlatformBrowser(this.platformId) || !image || !area || !box || !media) {
            throw new Error('ImageCropper: there is no loaded image to crop.');
        }
        const ratio = area.crop.width / area.crop.height;
        let width = area.crop.width;
        let height = area.crop.height;
        if (options.width && options.height) {
            width = options.width;
            height = options.height;
        } else if (options.width) {
            width = options.width;
            height = options.width / ratio;
        } else if (options.height) {
            height = options.height;
            width = options.height * ratio;
        }
        if (options.maxWidth && width > options.maxWidth) {
            height = (height * options.maxWidth) / width;
            width = options.maxWidth;
        }
        if (options.maxHeight && height > options.maxHeight) {
            width = (width * options.maxHeight) / height;
            height = options.maxHeight;
        }
        width = Math.max(1, Math.round(width));
        height = Math.max(1, Math.round(height));
        const canvas = this.document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('ImageCropper: the canvas is not supported.');
        }
        if (options.round ?? this.cropShape() === 'round') {
            context.beginPath();
            context.ellipse(width / 2, height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
            context.clip();
        }
        if (options.background) {
            context.fillStyle = options.background;
            context.fillRect(0, 0, width, height);
        }
        const position = this.effectivePosition();
        const zoom = this.effectiveZoom();
        context.imageSmoothingQuality = 'high';
        // the same transform as on screen, from the crop area to the canvas
        context.scale(width / box.width, height / box.height);
        context.translate(box.width / 2 + position.x, box.height / 2 + position.y);
        context.rotate((this.rotation() || 0) * DEG);
        context.scale(zoom * (this.flipHorizontal() ? -1 : 1), zoom * (this.flipVertical() ? -1 : 1));
        context.drawImage(image, -media.width / 2, -media.height / 2, media.width, media.height);
        return canvas;
    }
}

@NgModule({
    imports: [ImageCropper, SharedModule],
    exports: [ImageCropper, SharedModule]
})
export class ImageCropperModule {}
