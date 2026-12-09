import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, effect, ElementRef, inject, input, model, NgModule, numberAttribute, output, signal, TemplateRef, untracked, viewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { ColorPicker } from '@exhaustive-ui/core/colorpicker';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { ExclamationTriangleIcon, SpinnerIcon } from '@exhaustive-ui/core/icons';
import { ImageCropper } from '@exhaustive-ui/core/imagecropper';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Select } from '@exhaustive-ui/core/select';
import { Slider } from '@exhaustive-ui/core/slider';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import type { ImageCropperCrop, ImageCropperImageLoadEvent } from '@exhaustive-ui/core/types/imagecropper';
import type {
    ImageEditorAdjustments,
    ImageEditorAnnotation,
    ImageEditorAnnotationType,
    ImageEditorChangeEvent,
    ImageEditorCropPreset,
    ImageEditorDrawMode,
    ImageEditorErrorTemplateContext,
    ImageEditorExportOptions,
    ImageEditorExportSize,
    ImageEditorFilterPreset,
    ImageEditorImageErrorEvent,
    ImageEditorImageLoadEvent,
    ImageEditorLabels,
    ImageEditorOperation,
    ImageEditorPassThrough,
    ImageEditorPoint,
    ImageEditorRect,
    ImageEditorSaveEvent,
    ImageEditorSource,
    ImageEditorState,
    ImageEditorStatus,
    ImageEditorTool,
    ImageEditorToolbarItem,
    ImageEditorToolbarItemTemplateContext
} from '@exhaustive-ui/core/types/imageeditor';
import { uuid } from '@exhaustive-ui/utils';
import {
    ADJUSTMENT_RANGES,
    annotationBounds,
    annotationHandles,
    clamp,
    Drawable,
    drawAnnotation,
    drawScaled,
    emptyState,
    exportSize,
    format,
    Handle,
    hitTest,
    isBoxAnnotation,
    measureText,
    moveAnnotation,
    normalizeAngle,
    normalizeState,
    NEUTRAL_ADJUSTMENTS,
    OperationCache,
    pipelineSize,
    pixelate,
    renderAdjusted,
    renderState,
    resizeAnnotation,
    rotateAnnotation,
    scaleStroke,
    Size,
    transformAnnotation
} from './imageeditor-engine';
import { ImageEditorStyle } from './style/imageeditorstyle';
import { formatList, isEnglishLocale } from '@exhaustive-ui/core/utils';

/**
 * Default texts of ImageEditor.
 * @group Constants
 */
export const IMAGEEDITOR_DEFAULT_LABELS: ImageEditorLabels = {
    stage: 'Image',
    roleDescription: 'image editor',
    instructions:
        'Plus and minus zoom, 0 fits the image and 1 shows it at its actual size; the arrow keys move a zoomed image. With the annotate tool, Enter adds a shape of the chosen kind, the square brackets select the next or the previous annotation, the arrow keys move it, Alt with an arrow key resizes it, further with Shift, Delete removes it and Escape unselects it. Control Z undoes, Control Shift Z or Control Y redoes.',
    description: 'Edited image, {0} by {1} pixels.',
    annotationsDescription: '{count, plural, one {# annotation: {list}.} other {# annotations: {list}.}}',
    toolbar: 'Image editor tools',
    open: 'Open an image',
    crop: 'Crop',
    transform: 'Rotate and flip',
    resize: 'Resize',
    adjust: 'Adjust',
    filters: 'Filters',
    annotate: 'Annotate',
    undo: 'Undo',
    redo: 'Redo',
    reset: 'Reset',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fit: 'Fit to screen',
    actualSize: 'Actual size',
    download: 'Download',
    save: 'Save',
    close: 'Close',
    apply: 'Apply',
    cancel: 'Cancel',
    cropPresets: 'Aspect ratio',
    cropFree: 'Free',
    cropOriginal: 'Original',
    cropSquare: 'Square',
    cropCircle: 'Circle',
    rotateLeft: 'Rotate left',
    rotateRight: 'Rotate right',
    flipHorizontal: 'Flip horizontally',
    flipVertical: 'Flip vertically',
    straighten: 'Straighten',
    width: 'Width',
    height: 'Height',
    lockRatio: 'Keep the aspect ratio',
    brightness: 'Brightness',
    contrast: 'Contrast',
    saturation: 'Saturation',
    exposure: 'Exposure',
    temperature: 'Temperature',
    hue: 'Hue',
    grayscale: 'Grayscale',
    sepia: 'Sepia',
    blur: 'Blur',
    sharpen: 'Sharpen',
    resetAdjustments: 'Reset the adjustments',
    filterNone: 'None',
    filterVivid: 'Vivid',
    filterWarm: 'Warm',
    filterCool: 'Cool',
    filterMono: 'Mono',
    filterFaded: 'Faded',
    filterVintage: 'Vintage',
    filterDramatic: 'Dramatic',
    filterSoft: 'Soft',
    fontSansSerif: 'Sans serif',
    fontSerif: 'Serif',
    fontMonospace: 'Monospace',
    fontHandwriting: 'Handwriting',
    drawMode: 'Drawing tool',
    select: 'Select',
    pen: 'Pen',
    line: 'Line',
    arrow: 'Arrow',
    rect: 'Rectangle',
    ellipse: 'Ellipse',
    text: 'Text',
    redact: 'Redact',
    color: 'Color',
    strokeWidth: 'Stroke width',
    fill: 'Fill',
    font: 'Font',
    fontSize: 'Font size',
    textContent: 'Text',
    defaultText: 'Text',
    addAnnotation: 'Add',
    deleteAnnotation: 'Delete',
    annotations: 'Annotations',
    noAnnotations: 'No annotations yet.',
    rotated: 'Rotated {0}°',
    flippedHorizontal: 'Flipped horizontally',
    flippedVertical: 'Flipped vertically',
    cropped: 'Crop {0} × {1}',
    resized: 'Resized to {0} × {1}',
    filterApplied: 'Filter {0}',
    annotationAdded: '{0} added',
    annotationDeleted: '{0} deleted',
    annotationSelected: '{0} selected at {1}, {2}',
    annotationMoved: 'Moved to {0}, {1}',
    annotationResized: 'Size {0} × {1}',
    undone: 'Undone: {0}',
    redone: 'Redone: {0}',
    resetDone: 'All edits removed',
    zoomLevel: 'Zoom {0}%',
    loaded: 'Image loaded, {0} × {1} pixels',
    penNeedsPointer: 'The pen draws with the mouse, a pen or a finger',
    loading: 'Loading the image',
    error: 'The image could not be loaded',
    taintedError: 'The image comes from another site that does not allow editing it (CORS). Serve it with an Access-Control-Allow-Origin header and set crossOrigin to anonymous.',
    retry: 'Retry',
    empty: 'Drop an image here or open a file',
    dropHere: 'Drop the image to edit it',
    adjustmentsChanged: 'Adjustments',
    annotationChanged: 'Annotation'
};

/**
 * Default crop presets of ImageEditor; `label` is a key of the labels or a plain text.
 * @group Constants
 */
export const IMAGEEDITOR_CROP_PRESETS: ImageEditorCropPreset[] = [
    { label: 'cropFree', ratio: 'free' },
    { label: 'cropOriginal', ratio: 'original' },
    { label: 'cropSquare', ratio: 1 },
    { label: '4:3', ratio: 4 / 3 },
    { label: '3:2', ratio: 3 / 2 },
    { label: '16:9', ratio: 16 / 9 },
    { label: '3:4', ratio: 3 / 4 },
    { label: '9:16', ratio: 9 / 16 },
    { label: 'cropCircle', ratio: 1, shape: 'circle' }
];

/**
 * Default filter presets of ImageEditor; `label` is a key of the labels or a plain text.
 * @group Constants
 */
export const IMAGEEDITOR_FILTER_PRESETS: ImageEditorFilterPreset[] = [
    { name: 'none', label: 'filterNone', adjustments: {} },
    { name: 'vivid', label: 'filterVivid', adjustments: { saturation: 35, contrast: 15 } },
    { name: 'warm', label: 'filterWarm', adjustments: { temperature: 45, saturation: 10 } },
    { name: 'cool', label: 'filterCool', adjustments: { temperature: -45, brightness: 4 } },
    { name: 'mono', label: 'filterMono', adjustments: { grayscale: 100, contrast: 12 } },
    { name: 'faded', label: 'filterFaded', adjustments: { contrast: -25, brightness: 10, saturation: -25 } },
    { name: 'vintage', label: 'filterVintage', adjustments: { sepia: 45, contrast: -10, temperature: 15 } },
    { name: 'dramatic', label: 'filterDramatic', adjustments: { contrast: 45, saturation: -15, exposure: -10 } },
    { name: 'soft', label: 'filterSoft', adjustments: { blur: 8, brightness: 8, contrast: -10 } }
];

/**
 * Default toolbar of ImageEditor.
 * @group Constants
 */
export const IMAGEEDITOR_DEFAULT_TOOLBAR: ImageEditorToolbarItem[] = [
    'open',
    'separator',
    'crop',
    'transform',
    'resize',
    'adjust',
    'filters',
    'annotate',
    'separator',
    'undo',
    'redo',
    'reset',
    'separator',
    'zoomOut',
    'zoomIn',
    'fit',
    'actualSize',
    'separator',
    'download'
];

/**
 * Default fonts of the text annotations; their labels are keys of the labels, translated like the filter presets.
 * @group Constants
 */
export const IMAGEEDITOR_FONTS: { label: string; value: string }[] = [
    { label: 'fontSansSerif', value: 'system-ui, sans-serif' },
    { label: 'fontSerif', value: 'Georgia, serif' },
    { label: 'fontMonospace', value: 'ui-monospace, monospace' },
    { label: 'fontHandwriting', value: '"Comic Sans MS", "Segoe Print", cursive' }
];

const TOOLS: ImageEditorTool[] = ['crop', 'transform', 'resize', 'adjust', 'filters', 'annotate'];

const DRAW_MODES: ImageEditorDrawMode[] = ['select', 'pen', 'line', 'arrow', 'rect', 'ellipse', 'text', 'redact'];

const ADJUSTMENT_KEYS = Object.keys(ADJUSTMENT_RANGES) as (keyof ImageEditorAdjustments)[];

const ICONS: Record<string, string> = {
    open: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    crop: 'M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2',
    transform: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
    resize: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
    adjust: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
    filters: 'M7 9a5 5 0 1 0 10 0a5 5 0 1 0-10 0M3.5 15a5 5 0 1 0 10 0a5 5 0 1 0-10 0M10.5 15a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
    annotate: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
    redo: 'M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13',
    reset: 'M3 3v6h6M3.5 15a9 9 0 1 0 2.1-9.4L3 9',
    zoomIn: 'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-4.3-4.3M11 8v6M8 11h6',
    zoomOut: 'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-4.3-4.3M8 11h6',
    fit: 'M3 9V5a2 2 0 0 1 2-2h4M15 3h4a2 2 0 0 1 2 2v4M21 15v4a2 2 0 0 1-2 2h-4M9 21H5a2 2 0 0 1-2-2v-4',
    actualSize: 'M4 4h16v16H4zM9 9h6v6H9z',
    download: 'M12 3v12M7 10l5 5 5-5M5 21h14',
    save: 'M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 3v5h8M7 21v-7h10v7',
    close: 'M18 6 6 18M6 6l12 12',
    rotateLeft: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
    rotateRight: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
    flipHorizontal: 'M12 3v18M8 7l-5 5 5 5zM16 7l5 5-5 5z',
    flipVertical: 'M3 12h18M7 8l5-5 5 5zM7 16l5 5 5-5z',
    select: 'M5 3l6 17 2.5-7.5L21 10z',
    pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    line: 'M5 19 19 5',
    arrow: 'M5 19 19 5M10 5h9v9',
    rect: 'M4 6h16v12H4z',
    ellipse: 'M2 12a10 7 0 1 0 20 0a10 7 0 1 0-20 0',
    text: 'M5 7V4h14v3M12 4v16M9 20h6',
    redact: 'M4 4h5v5H4zM15 4h5v5h-5zM9.5 9.5h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z',
    delete: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    add: 'M12 5v14M5 12h14'
};

type Point = ImageEditorPoint;

type HistoryEntry = { state: ImageEditorState; label: string };

type Drag =
    | { kind: 'pan'; pointerId: number; start: Point; pan: Point }
    | { kind: 'move'; pointerId: number; start: Point; annotation: ImageEditorAnnotation; moved: boolean }
    | { kind: 'resize'; pointerId: number; start: Point; annotation: ImageEditorAnnotation; handle: Handle }
    | { kind: 'draw'; pointerId: number; start: Point; annotation: ImageEditorAnnotation; moved: boolean };

let annotationCounter = 0;

const newId = () => `a${Date.now().toString(36)}${(annotationCounter++).toString(36)}`;

/**
 * ImageEditor edits an image in the browser without any dependency: crop, rotate, flip, resize, color adjustments and filters, annotations, with a non-destructive list of edits, undo and redo, zoom and pan, and the result as a Blob.
 * @group Components
 */
@Component({
    selector: 'p-image-editor, p-imageeditor',
    standalone: true,
    imports: [NgTemplateOutlet, FormsModule, SharedModule, BindModule, SpinnerIcon, ExclamationTriangleIcon, ImageCropper, Slider, ColorPicker, InputNumber, InputText, Select, ToggleSwitch],
    template: `
        @if (toolbarItems().length) {
            <div #toolbar [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="labelOf('toolbar')" [attr.aria-disabled]="disabled() || undefined" (keydown)="onToolbarKeyDown($event)" (focusin)="onToolbarFocusIn($event)" [pBind]="ptm('toolbar')">
                @for (item of toolbarItems(); track item.key) {
                    @switch (item.kind) {
                        @case ('separator') {
                            <span [class]="cx('toolbarSeparator')" role="separator" aria-orientation="vertical" [pBind]="ptm('toolbarSeparator')"></span>
                        }
                        @case ('custom') {
                            @if (toolbarItemTemplate()) {
                                <ng-container *ngTemplateOutlet="toolbarItemTemplate()!; context: { $implicit: item.id, editor: this }" />
                            }
                        }
                        @default {
                            <button
                                type="button"
                                [class]="cx('toolbarButton', { item })"
                                [attr.data-p-item]="item.id"
                                [attr.aria-label]="labelOf($any(item.id))"
                                [attr.title]="labelOf($any(item.id))"
                                [attr.aria-pressed]="item.kind === 'tool' ? tool() === item.id : undefined"
                                [attr.aria-disabled]="isItemDisabled(item.id) || undefined"
                                (click)="onToolbarItem(item.id)"
                                [pBind]="ptm('toolbarButton')"
                            >
                                <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('icon')"><path [attr.d]="icon(item.id)" /></svg>
                            </button>
                            @if (item.id === 'zoomIn' && status() === 'loaded') {
                                <span [class]="cx('zoomLevel')" aria-hidden="true" [pBind]="ptm('zoomLevel')">{{ zoomPercent() }}%</span>
                            }
                        }
                    }
                }
            </div>
        }
        <div [class]="cx('body')" [pBind]="ptm('body')">
            <div
                #stage
                [class]="cx('stage')"
                role="application"
                [attr.tabindex]="status() === 'loaded' && !disabled() ? 0 : -1"
                [attr.aria-label]="ariaLabelledBy() ? undefined : ariaLabel() || labelOf('stage')"
                [attr.aria-labelledby]="ariaLabelledBy()"
                [attr.aria-roledescription]="labelOf('roleDescription')"
                [attr.aria-describedby]="uid + '_description ' + uid + '_instructions'"
                [attr.aria-disabled]="disabled() || undefined"
                [hidden]="cropping()"
                (pointerdown)="onPointerDown($event)"
                (pointermove)="onPointerMove($event)"
                (pointerup)="onPointerUp($event)"
                (pointercancel)="onPointerUp($event, true)"
                (wheel)="onWheel($event)"
                (keydown)="onStageKeyDown($event)"
                (dragover)="onDragOver($event)"
                (dragleave)="dragOver.set(false)"
                (drop)="onDrop($event)"
                [pBind]="ptm('stage')"
            >
                <canvas #canvas [class]="cx('canvas')" aria-hidden="true" [pBind]="ptm('canvas')"></canvas>
                @switch (status()) {
                    @case ('loading') {
                        <div [class]="cx('loading')" role="status" [pBind]="ptm('loading')">
                            @if (loadingTemplate()) {
                                <ng-container *ngTemplateOutlet="loadingTemplate()!" />
                            } @else {
                                <svg data-p-icon="spinner" [spin]="true" [class]="cx('messageIcon')" aria-hidden="true" />
                                <span>{{ labelOf('loading') }}</span>
                            }
                        </div>
                    }
                    @case ('error') {
                        <div [class]="cx('error')" role="alert" [pBind]="ptm('error')">
                            @if (errorTemplate()) {
                                <ng-container *ngTemplateOutlet="errorTemplate()!; context: errorContext()" />
                            } @else {
                                <svg data-p-icon="exclamation-triangle" [class]="cx('messageIcon')" aria-hidden="true" />
                                <span>{{ errorReason() === 'tainted' ? labelOf('taintedError') : labelOf('error') }}</span>
                                <button type="button" [class]="cx('button')" (click)="reload()" [pBind]="ptm('button')">{{ labelOf('retry') }}</button>
                            }
                        </div>
                    }
                    @case ('empty') {
                        <div [class]="cx('empty')" [pBind]="ptm('empty')">
                            @if (emptyTemplate()) {
                                <ng-container *ngTemplateOutlet="emptyTemplate()!" />
                            } @else {
                                <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('emptyIcon')"><path [attr.d]="icon('open')" /></svg>
                                <span>{{ dragOver() ? labelOf('dropHere') : labelOf('empty') }}</span>
                                @if (!disabled()) {
                                    <button type="button" [class]="cx('button')" (click)="open()" [pBind]="ptm('button')">{{ labelOf('open') }}</button>
                                }
                            }
                        </div>
                    }
                }
            </div>
            @if (cropping() && cropSource()) {
                <p-image-cropper
                    [class]="cx('cropper')"
                    [src]="cropSource()"
                    [aspectRatio]="cropRatio()"
                    [cropShape]="cropPreset().shape === 'circle' ? 'round' : 'rect'"
                    [(crop)]="cropRect"
                    [minZoom]="0.05"
                    [maxZoom]="4"
                    [cropPadding]="16"
                    [ariaLabel]="labelOf('crop')"
                    [unstyled]="unstyled()"
                    (onImageLoad)="onCropperLoad($event)"
                />
            }
            @if (tool() && status() === 'loaded') {
                <div [class]="cx('panel')" role="group" [attr.aria-labelledby]="uid + '_panel_title'" (keydown)="onPanelKeyDown($event)" [pBind]="ptm('panel')">
                    <div [class]="cx('panelHeader')" [pBind]="ptm('panelHeader')">
                        <span [class]="cx('panelTitle')" [attr.id]="uid + '_panel_title'" [pBind]="ptm('panelTitle')">{{ labelOf(tool()!) }}</span>
                        <button type="button" [class]="cx('iconButton')" [attr.aria-label]="labelOf('close')" [attr.title]="labelOf('close')" (click)="closeTool()" [pBind]="ptm('button')">
                            <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('icon')"><path [attr.d]="icon('close')" /></svg>
                        </button>
                    </div>
                    <div [class]="cx('panelContent')" [pBind]="ptm('panelContent')">
                        @switch (tool()) {
                            @case ('crop') {
                                <div [class]="cx('section')" [pBind]="ptm('section')">
                                    <span [class]="cx('label')" [attr.id]="uid + '_crop_presets'" [pBind]="ptm('label')">{{ labelOf('cropPresets') }}</span>
                                    <div [class]="cx('options')" role="radiogroup" [attr.aria-labelledby]="uid + '_crop_presets'" (keydown)="onRadioKeyDown($event, cropPresetsList().length, cropPresetIndex(), selectCropPreset)">
                                        @for (preset of cropPresetsList(); track $index) {
                                            <button
                                                type="button"
                                                role="radio"
                                                [class]="cx('option', { checked: $index === cropPresetIndex() })"
                                                [attr.aria-checked]="$index === cropPresetIndex()"
                                                [attr.tabindex]="$index === cropPresetIndex() ? 0 : -1"
                                                (click)="selectCropPreset($index)"
                                                [pBind]="ptm('option')"
                                            >
                                                {{ presetLabel(preset.label) }}
                                            </button>
                                        }
                                    </div>
                                </div>
                                <div [class]="cx('actions')">
                                    <button type="button" [class]="cx('button', { primary: true })" (click)="applyCrop()" [disabled]="!cropRect()" [pBind]="ptm('button')">{{ labelOf('apply') }}</button>
                                    <button type="button" [class]="cx('button')" (click)="closeTool()" [pBind]="ptm('button')">{{ labelOf('cancel') }}</button>
                                </div>
                            }
                            @case ('transform') {
                                <div [class]="cx('buttonGrid')">
                                    @for (action of transformActions; track action) {
                                        <button type="button" [class]="cx('button')" (click)="onTransformAction(action)" [pBind]="ptm('button')">
                                            <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('icon')"><path [attr.d]="icon(action)" /></svg>
                                            <span>{{ labelOf(action) }}</span>
                                        </button>
                                    }
                                </div>
                                <div [class]="cx('section')" [pBind]="ptm('section')">
                                    <span [class]="cx('sliderHeader')">
                                        <span [class]="cx('label')" [attr.id]="uid + '_straighten'" [pBind]="ptm('label')">{{ labelOf('straighten') }}</span>
                                        <span [class]="cx('value')" aria-hidden="true">{{ fineAngle() }}°</span>
                                    </span>
                                    <p-slider [ngModelOptions]="{ standalone: true }" [ngModel]="fineAngle()" [min]="-45" [max]="45" [step]="1" [ariaLabelledBy]="uid + '_straighten'" [unstyled]="unstyled()" (ngModelChange)="straighten($event)" />
                                </div>
                            }
                            @case ('resize') {
                                <div [class]="cx('fieldRow')">
                                    <div [class]="cx('section')" [pBind]="ptm('section')">
                                        <label [class]="cx('label')" [attr.for]="uid + '_width'" [pBind]="ptm('label')">{{ labelOf('width') }}</label>
                                        <p-input-number
                                            [inputId]="uid + '_width'"
                                            [ngModelOptions]="{ standalone: true }"
                                            [ngModel]="resizeWidth()"
                                            [min]="1"
                                            [max]="16384"
                                            [useGrouping]="false"
                                            [fluid]="true"
                                            [unstyled]="unstyled()"
                                            (ngModelChange)="setResizeWidth($event)"
                                        />
                                    </div>
                                    <div [class]="cx('section')" [pBind]="ptm('section')">
                                        <label [class]="cx('label')" [attr.for]="uid + '_height'" [pBind]="ptm('label')">{{ labelOf('height') }}</label>
                                        <p-input-number
                                            [inputId]="uid + '_height'"
                                            [ngModelOptions]="{ standalone: true }"
                                            [ngModel]="resizeHeight()"
                                            [min]="1"
                                            [max]="16384"
                                            [useGrouping]="false"
                                            [fluid]="true"
                                            [unstyled]="unstyled()"
                                            (ngModelChange)="setResizeHeight($event)"
                                        />
                                    </div>
                                </div>
                                <div [class]="cx('switchField')">
                                    <p-toggle-switch [inputId]="uid + '_lock'" [ngModelOptions]="{ standalone: true }" [ngModel]="lockRatio()" [unstyled]="unstyled()" (ngModelChange)="lockRatio.set($event)" />
                                    <label [class]="cx('label')" [attr.for]="uid + '_lock'" [pBind]="ptm('label')">{{ labelOf('lockRatio') }}</label>
                                </div>
                                <div [class]="cx('actions')">
                                    <button type="button" [class]="cx('button', { primary: true })" (click)="applyResize()" [pBind]="ptm('button')">{{ labelOf('apply') }}</button>
                                </div>
                            }
                            @case ('adjust') {
                                @for (key of adjustmentKeys; track key) {
                                    <div [class]="cx('section')" [pBind]="ptm('section')">
                                        <span [class]="cx('sliderHeader')">
                                            <span [class]="cx('label')" [attr.id]="uid + '_adjust_' + key" [pBind]="ptm('label')">{{ labelOf(key) }}</span>
                                            <span [class]="cx('value')" aria-hidden="true">{{ current().adjustments[key] }}</span>
                                        </span>
                                        <p-slider
                                            [ngModelOptions]="{ standalone: true }"
                                            [ngModel]="current().adjustments[key]"
                                            [min]="adjustmentRange(key)[0]"
                                            [max]="adjustmentRange(key)[1]"
                                            [step]="1"
                                            [ariaLabelledBy]="uid + '_adjust_' + key"
                                            [unstyled]="unstyled()"
                                            (ngModelChange)="setAdjustment(key, $event)"
                                        />
                                    </div>
                                }
                                <div [class]="cx('actions')">
                                    <button type="button" [class]="cx('button')" (click)="resetAdjustments()" [pBind]="ptm('button')">{{ labelOf('resetAdjustments') }}</button>
                                </div>
                            }
                            @case ('filters') {
                                <div [class]="cx('filters')" role="radiogroup" [attr.aria-labelledby]="uid + '_panel_title'" (keydown)="onRadioKeyDown($event, filterPresetsList().length, filterIndex(), selectFilterAt)">
                                    @for (preset of filterPresetsList(); track preset.name; let i = $index) {
                                        <button
                                            type="button"
                                            role="radio"
                                            [class]="cx('filter', { checked: i === filterIndex() })"
                                            [attr.aria-checked]="i === filterIndex()"
                                            [attr.tabindex]="i === (filterIndex() < 0 ? 0 : filterIndex()) ? 0 : -1"
                                            (click)="applyFilter(preset.name)"
                                            [pBind]="ptm('option')"
                                        >
                                            @if (filterThumbs()[preset.name]; as thumb) {
                                                <img [class]="cx('filterThumb')" [attr.src]="thumb" alt="" />
                                            } @else {
                                                <span [class]="cx('filterThumb')"></span>
                                            }
                                            <span>{{ presetLabel(preset.label) }}</span>
                                        </button>
                                    }
                                </div>
                            }
                            @case ('annotate') {
                                <div [class]="cx('section')" [pBind]="ptm('section')">
                                    <span [class]="cx('label')" [attr.id]="uid + '_draw_mode'" [pBind]="ptm('label')">{{ labelOf('drawMode') }}</span>
                                    <div [class]="cx('options', { icons: true })" role="radiogroup" [attr.aria-labelledby]="uid + '_draw_mode'" (keydown)="onRadioKeyDown($event, drawModes.length, drawModeIndex(), selectDrawModeAt)">
                                        @for (mode of drawModes; track mode; let i = $index) {
                                            <button
                                                type="button"
                                                role="radio"
                                                [class]="cx('option', { checked: mode === drawMode(), icon: true })"
                                                [attr.aria-checked]="mode === drawMode()"
                                                [attr.aria-label]="labelOf(mode)"
                                                [attr.title]="labelOf(mode)"
                                                [attr.tabindex]="mode === drawMode() ? 0 : -1"
                                                (click)="drawMode.set(mode)"
                                                [pBind]="ptm('option')"
                                            >
                                                <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('icon')"><path [attr.d]="icon(mode)" /></svg>
                                            </button>
                                        }
                                    </div>
                                </div>
                                @if (drawMode() !== 'select' && drawMode() !== 'pen') {
                                    <div [class]="cx('actions')">
                                        <button type="button" [class]="cx('button')" (click)="addDefaultAnnotation()" [pBind]="ptm('button')">
                                            <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('icon')"><path [attr.d]="icon('add')" /></svg>
                                            <span>{{ labelOf('addAnnotation') }} {{ labelOf(drawMode()) }}</span>
                                        </button>
                                    </div>
                                }
                                @if (styleTarget() !== 'redact') {
                                    <div [class]="cx('switchField')">
                                        <p-color-picker [inputId]="uid + '_color'" [ngModelOptions]="{ standalone: true }" [ngModel]="activeColor()" appendTo="body" [unstyled]="unstyled()" (ngModelChange)="setStyle({ color: $event })" />
                                        <label [class]="cx('label')" [attr.for]="uid + '_color'" [pBind]="ptm('label')">{{ labelOf('color') }}</label>
                                    </div>
                                }
                                @if (styleTarget() !== 'text' && styleTarget() !== 'redact') {
                                    <div [class]="cx('section')" [pBind]="ptm('section')">
                                        <span [class]="cx('sliderHeader')">
                                            <span [class]="cx('label')" [attr.id]="uid + '_stroke'" [pBind]="ptm('label')">{{ labelOf('strokeWidth') }}</span>
                                            <span [class]="cx('value')" aria-hidden="true">{{ activeStrokeWidth() }}</span>
                                        </span>
                                        <p-slider
                                            [ngModelOptions]="{ standalone: true }"
                                            [ngModel]="activeStrokeWidth()"
                                            [min]="1"
                                            [max]="40"
                                            [step]="1"
                                            [ariaLabelledBy]="uid + '_stroke'"
                                            [unstyled]="unstyled()"
                                            (ngModelChange)="setStyle({ strokeWidth: $event })"
                                        />
                                    </div>
                                }
                                @if (styleTarget() === 'rect' || styleTarget() === 'ellipse') {
                                    <div [class]="cx('switchField')">
                                        <p-toggle-switch [inputId]="uid + '_fill'" [ngModelOptions]="{ standalone: true }" [ngModel]="activeFill()" [unstyled]="unstyled()" (ngModelChange)="setStyle({ fill: $event })" />
                                        <label [class]="cx('label')" [attr.for]="uid + '_fill'" [pBind]="ptm('label')">{{ labelOf('fill') }}</label>
                                    </div>
                                }
                                @if (styleTarget() === 'text') {
                                    @if (selectedAnnotation()?.type === 'text') {
                                        <div [class]="cx('section')" [pBind]="ptm('section')">
                                            <label [class]="cx('label')" [attr.for]="uid + '_text'" [pBind]="ptm('label')">{{ labelOf('textContent') }}</label>
                                            <textarea pInputText [attr.id]="uid + '_text'" [class]="cx('textInput')" rows="2" [ngModelOptions]="{ standalone: true }" [ngModel]="selectedAnnotation()!.text" (ngModelChange)="setText($event)"></textarea>
                                        </div>
                                    }
                                    <div [class]="cx('section')" [pBind]="ptm('section')">
                                        <span [class]="cx('label')" [attr.id]="uid + '_font'" [pBind]="ptm('label')">{{ labelOf('font') }}</span>
                                        <p-select
                                            [options]="fontOptions()"
                                            optionLabel="label"
                                            optionValue="value"
                                            [ngModelOptions]="{ standalone: true }"
                                            [ngModel]="activeFont()"
                                            [ariaLabelledBy]="uid + '_font'"
                                            appendTo="body"
                                            [fluid]="true"
                                            [unstyled]="unstyled()"
                                            (ngModelChange)="setStyle({ fontFamily: $event })"
                                        />
                                    </div>
                                    <div [class]="cx('section')" [pBind]="ptm('section')">
                                        <label [class]="cx('label')" [attr.for]="uid + '_fontsize'" [pBind]="ptm('label')">{{ labelOf('fontSize') }}</label>
                                        <p-input-number
                                            [inputId]="uid + '_fontsize'"
                                            [ngModelOptions]="{ standalone: true }"
                                            [ngModel]="activeFontSize()"
                                            [min]="6"
                                            [max]="1000"
                                            [showButtons]="true"
                                            [fluid]="true"
                                            [unstyled]="unstyled()"
                                            (ngModelChange)="setStyle({ fontSize: $event })"
                                        />
                                    </div>
                                }
                                <div [class]="cx('section')" [pBind]="ptm('section')">
                                    <span [class]="cx('label')" [attr.id]="uid + '_layers'" [pBind]="ptm('label')">{{ labelOf('annotations') }}</span>
                                    @if (current().annotations.length) {
                                        <ul [class]="cx('layers')" [attr.aria-labelledby]="uid + '_layers'" [pBind]="ptm('layers')">
                                            @for (annotation of current().annotations; track annotation.id; let i = $index) {
                                                <li [class]="cx('layer', { selected: annotation.id === selectedId() })" [pBind]="ptm('layer')">
                                                    <button type="button" [class]="cx('layerButton')" [attr.aria-pressed]="annotation.id === selectedId()" (click)="selectAnnotation(annotation.id, true)">
                                                        <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('icon')"><path [attr.d]="icon(annotation.type)" /></svg>
                                                        <span>{{ annotationName(annotation, i) }}</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        [class]="cx('iconButton')"
                                                        [attr.aria-label]="labelOf('deleteAnnotation') + ' ' + annotationName(annotation, i)"
                                                        [attr.title]="labelOf('deleteAnnotation')"
                                                        (click)="removeAnnotation(annotation.id)"
                                                    >
                                                        <svg viewBox="0 0 24 24" aria-hidden="true" [class]="cx('icon')"><path [attr.d]="icon('delete')" /></svg>
                                                    </button>
                                                </li>
                                            }
                                        </ul>
                                    } @else {
                                        <span [class]="cx('hint')">{{ labelOf('noAnnotations') }}</span>
                                    }
                                </div>
                            }
                        }
                    </div>
                </div>
            }
        </div>
        <input #fileInput type="file" [attr.accept]="accept()" hidden (change)="onFileSelected($event)" />
        <span class="p-hidden-accessible" [attr.id]="uid + '_description'">{{ description() }}</span>
        <span class="p-hidden-accessible" [attr.id]="uid + '_instructions'">{{ labelOf('instructions') }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [ImageEditorStyle, { provide: PARENT_INSTANCE, useExisting: ImageEditor }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '(keydown)': 'onHostKeyDown($event)'
    },
    hostDirectives: [Bind]
})
export class ImageEditor extends BaseComponent<ImageEditorPassThrough> {
    componentName = 'ImageEditor';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(ImageEditorStyle);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        effect(() => {
            const src = this.src();
            untracked(() => this.load(src));
        });

        // a state set from outside starts a new history
        effect(() => {
            const state = this.state();
            untracked(() => {
                if (!state || state === this.lastEmittedState) return;
                this.history.set({ entries: [{ state: normalizeState(state), label: '' }], index: 0 });
                this.selectedId.set(null);
            });
        });

        // redraws on every change of what is shown
        effect(() => {
            this.current();
            this.viewScale();
            this.pan();
            this.stageSize();
            this.selectedId();
            this.status();
            this.tool();
            untracked(() => this.scheduleDraw());
        });

        // the crop tool works on a snapshot of the edited image
        effect(() => {
            const cropping = this.cropping();
            untracked(() => (cropping ? this.prepareCrop() : this.cropSource.set(null)));
        });

        // the resize fields follow the edited size
        effect(() => {
            const size = this.editedSize();
            this.tool();
            untracked(() => {
                if (!size) return;
                this.resizeWidth.set(size.width);
                this.resizeHeight.set(size.height);
            });
        });

        // the filter thumbnails follow the geometry of the image
        effect(() => {
            const tool = this.tool();
            const operations = this.current().operations;
            this.status();
            untracked(() => {
                if (tool === 'filters') this.buildFilterThumbs(operations);
            });
        });
    }

    onAfterViewInit() {
        if (!this.isBrowser) return;
        const stage = this.stageViewChild()?.nativeElement;
        if (stage && typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => this.measure());
            this.resizeObserver.observe(stage);
        }
        this.measure();
        this.syncToolbarTabindex();
    }

    onAfterViewChecked() {
        this.syncToolbarTabindex();
    }

    onDestroy() {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        if (this.frame && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.loadToken++;
        this.releaseOriginal();
    }

    /******************** Inputs ********************/

    /**
     * Image to edit: an URL, a data URL, a File or a Blob. Files and Blobs are decoded with their EXIF orientation.
     * @group Props
     */
    readonly src = input<ImageEditorSource>();
    /**
     * CORS setting of a remote image. A remote image needs `anonymous` and the CORS headers of its server to be edited; without them the canvas would be tainted and the component shows an error.
     * @group Props
     */
    readonly crossOrigin = input<'anonymous' | 'use-credentials' | undefined>();
    /**
     * The edits: operations, adjustments and annotations, bound two-way with `[(state)]`. Setting it from outside starts a new undo history.
     * @group Props
     */
    readonly state = model<ImageEditorState | null | undefined>(undefined);
    /**
     * Open tool panel, bound two-way with `[(tool)]`.
     * @group Props
     */
    readonly tool = model<ImageEditorTool | null>(null);
    /**
     * Items of the toolbar, in order: tools, actions, `separator`, and the names of custom items rendered with the `toolbaritem` template. An empty array hides the toolbar.
     * @group Props
     */
    readonly toolbar = input<ImageEditorToolbarItem[]>(IMAGEEDITOR_DEFAULT_TOOLBAR);
    /**
     * Crop presets; a label that is a key of the labels is translated.
     * @group Props
     */
    readonly cropPresets = input<ImageEditorCropPreset[]>(IMAGEEDITOR_CROP_PRESETS);
    /**
     * Filter presets; a label that is a key of the labels is translated.
     * @group Props
     */
    readonly filterPresets = input<ImageEditorFilterPreset[]>(IMAGEEDITOR_FILTER_PRESETS);
    /**
     * Fonts offered for the text annotations; a label that is a key of the labels is translated.
     * @group Props
     */
    readonly fonts = input<{ label: string; value: string }[]>(IMAGEEDITOR_FONTS);
    /**
     * Color of new annotations.
     * @defaultValue '#e11d48'
     * @group Props
     */
    readonly defaultColor = input<string>('#e11d48');
    /**
     * Stroke width of new annotations, in pixels of the screen at the current zoom.
     * @defaultValue 4
     * @group Props
     */
    readonly defaultStrokeWidth = input<number, unknown>(4, { transform: numberAttribute });
    /**
     * Options of the image given by the save and download buttons.
     * @group Props
     */
    readonly exportOptions = input<ImageEditorExportOptions | undefined>();
    /**
     * Name of the downloaded file, without its extension.
     * @defaultValue 'image'
     * @group Props
     */
    readonly filename = input<string>('image');
    /**
     * File types offered by the open button.
     * @defaultValue 'image/*'
     * @group Props
     */
    readonly accept = input<string>('image/*');
    /**
     * Longest side in pixels of the image shown while editing; the export always uses the full resolution.
     * @defaultValue 2048
     * @group Props
     */
    readonly previewMaxSize = input<number, unknown>(2048, { transform: numberAttribute });
    /**
     * Largest zoom, 1 being the actual size.
     * @defaultValue 8
     * @group Props
     */
    readonly maxZoom = input<number, unknown>(8, { transform: numberAttribute });
    /**
     * Distance in pixels of the screen that the arrow keys move an annotation; ten times further with Shift.
     * @defaultValue 8
     * @group Props
     */
    readonly keyboardStep = input<number, unknown>(8, { transform: numberAttribute });
    /**
     * Number of steps kept by the undo history.
     * @defaultValue 100
     * @group Props
     */
    readonly historyLimit = input<number, unknown>(100, { transform: numberAttribute });
    /**
     * Whether the image can not be edited.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Text alternative of the image, added to the description of the stage.
     * @group Props
     */
    readonly alt = input<string | undefined>();
    /**
     * Texts of the component, merged with the `imageEditor` texts of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<ImageEditorLabels> | undefined>();
    /**
     * Accessible name of the stage.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the stage.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke after every edit, undo, redo and reset.
     * @param {ImageEditorChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly onChange = output<ImageEditorChangeEvent>();
    /**
     * Callback to invoke when the save button is pressed or `save()` is called, with the edited image.
     * @param {ImageEditorSaveEvent} event - Custom save event.
     * @group Emits
     */
    readonly onSave = output<ImageEditorSaveEvent>();
    /**
     * Callback to invoke when an image is loaded.
     * @param {ImageEditorImageLoadEvent} event - Custom image load event.
     * @group Emits
     */
    readonly onImageLoad = output<ImageEditorImageLoadEvent>();
    /**
     * Callback to invoke when an image can not be loaded or edited.
     * @param {ImageEditorImageErrorEvent} event - Custom image error event.
     * @group Emits
     */
    readonly onImageError = output<ImageEditorImageErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom toolbar item, for every name of the toolbar input that is not a built-in item.
     * @param {ImageEditorToolbarItemTemplateContext} context - item context.
     * @group Templates
     */
    readonly toolbarItemTemplate = contentChild<TemplateRef<ImageEditorToolbarItemTemplateContext>>('toolbaritem', { descendants: false });
    /**
     * Custom content shown while the image loads.
     * @group Templates
     */
    readonly loadingTemplate = contentChild<TemplateRef<void>>('loading', { descendants: false });
    /**
     * Custom content shown when the image can not be loaded.
     * @param {ImageEditorErrorTemplateContext} context - error context.
     * @group Templates
     */
    readonly errorTemplate = contentChild<TemplateRef<ImageEditorErrorTemplateContext>>('error', { descendants: false });
    /**
     * Custom content shown without an image.
     * @group Templates
     */
    readonly emptyTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });

    /******************** State ********************/

    readonly isBrowser = isPlatformBrowser(this.platformId);

    readonly uid = uuid('pn_id_');

    readonly status = signal<ImageEditorStatus>('empty');

    readonly errorReason = signal<'load' | 'tainted'>('load');

    readonly original = signal<{ image: Drawable; size: Size } | null>(null);

    readonly history = signal<{ entries: HistoryEntry[]; index: number }>({ entries: [{ state: emptyState(), label: '' }], index: 0 });

    /**
     * Edits in progress with the pointer, not yet in the history.
     */
    readonly draft = signal<ImageEditorState | null>(null);

    readonly current = computed<ImageEditorState>(() => {
        const draft = this.draft();
        if (draft) return draft;
        const { entries, index } = this.history();
        return entries[index].state;
    });

    readonly canUndo = computed(() => this.history().index > 0);

    readonly canRedo = computed(() => this.history().index < this.history().entries.length - 1);

    readonly drawMode = signal<ImageEditorDrawMode>('select');

    readonly selectedId = signal<string | null>(null);

    readonly selectedAnnotation = computed(() => {
        const id = this.selectedId();
        return id ? (this.current().annotations.find((annotation) => annotation.id === id) ?? null) : null;
    });

    /**
     * Zoom: 'fit' or a scale, 1 being the actual size.
     */
    readonly zoomMode = signal<'fit' | number>('fit');

    readonly pan = signal<Point>({ x: 0, y: 0 });

    readonly stageSize = signal<Size | null>(null);

    readonly dragOver = signal(false);

    readonly announcement = signal('');

    readonly cropSource = signal<Blob | null>(null);

    readonly cropRect = signal<ImageCropperCrop | null | undefined>(null);

    readonly cropPresetIndex = signal(0);

    readonly resizeWidth = signal(0);

    readonly resizeHeight = signal(0);

    readonly lockRatio = signal(true);

    readonly filterThumbs = signal<Record<string, string>>({});

    readonly color = signal<string | null>(null);

    readonly strokeWidth = signal<number | null>(null);

    readonly fill = signal(false);

    readonly fontFamily = signal<string | null>(null);

    readonly fontSize = signal<number | null>(null);

    readonly stageViewChild = viewChild<ElementRef<HTMLElement>>('stage');

    readonly canvasViewChild = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

    readonly toolbarViewChild = viewChild<ElementRef<HTMLElement>>('toolbar');

    readonly fileInputViewChild = viewChild<ElementRef<HTMLInputElement>>('fileInput');

    readonly adjustmentKeys = ADJUSTMENT_KEYS;

    readonly drawModes = DRAW_MODES;

    readonly transformActions: ('rotateLeft' | 'rotateRight' | 'flipHorizontal' | 'flipVertical')[] = ['rotateLeft', 'rotateRight', 'flipHorizontal', 'flipVertical'];

    /** Texts in use: the `labels` input, then the `imageEditor` section of the translation, then the English defaults. */
    readonly mergedLabels = injectLabels<ImageEditorLabels>('imageEditor', IMAGEEDITOR_DEFAULT_LABELS, this.labels);

    /** Locale of the plural rules of the texts: the `locale` of `provideExhaustive`, then the `LOCALE_ID`. */
    private readonly textLocale = injectLocale();

    /** The fonts with their labels translated. */
    readonly fontOptions = computed(() => this.fonts().map((font) => ({ ...font, label: this.presetLabel(font.label) })));

    readonly toolbarItems = computed(() =>
        (this.toolbar() ?? []).map((id, index) => ({
            id,
            key: `${id}_${index}`,
            kind: id === 'separator' ? 'separator' : TOOLS.includes(id as ImageEditorTool) ? 'tool' : ICONS[id] && id !== 'close' ? 'action' : 'custom'
        }))
    );

    readonly editedSize = computed<Size | null>(() => {
        const original = this.original();
        return original ? pipelineSize(original.size, this.current().operations) : null;
    });

    readonly fitScale = computed(() => {
        const size = this.editedSize();
        const stage = this.stageSize();
        if (!size || !stage) return 1;
        const padding = Math.min(24, stage.width / 20, stage.height / 20);
        return Math.max(0.01, Math.min((stage.width - 2 * padding) / size.width, (stage.height - 2 * padding) / size.height));
    });

    readonly viewScale = computed(() => {
        const mode = this.zoomMode();
        return mode === 'fit' ? this.fitScale() : mode;
    });

    readonly zoomPercent = computed(() => Math.round(this.viewScale() * 100));

    readonly cropping = computed(() => this.tool() === 'crop' && this.status() === 'loaded');

    readonly cropPresetsList = computed(() => this.cropPresets() ?? []);

    readonly cropPreset = computed<ImageEditorCropPreset>(() => this.cropPresetsList()[this.cropPresetIndex()] ?? { label: 'cropFree', ratio: 'free' });

    readonly cropRatio = computed<number | 'free'>(() => {
        const preset = this.cropPreset();
        if (preset.ratio === 'original') {
            const size = this.editedSize();
            return size ? size.width / size.height : 'free';
        }
        return preset.ratio;
    });

    readonly filterPresetsList = computed(() => this.filterPresets() ?? []);

    readonly filterIndex = computed(() => {
        const filter = this.current().filter ?? null;
        return this.filterPresetsList().findIndex((preset) => preset.name === filter || (!filter && preset.name === 'none'));
    });

    readonly drawModeIndex = computed(() => DRAW_MODES.indexOf(this.drawMode()));

    /**
     * Residual angle of the trailing rotation, shown by the straighten slider.
     */
    readonly fineAngle = computed(() => {
        const last = this.current().operations.at(-1);
        if (last?.type !== 'rotate') return 0;
        return Math.round((last.angle - 90 * Math.round(last.angle / 90)) * 10) / 10;
    });

    /**
     * Kind of annotation the style fields apply to: the selected one, or the one the drawing mode creates.
     */
    readonly styleTarget = computed<ImageEditorAnnotationType | 'select'>(() => this.selectedAnnotation()?.type ?? this.drawMode());

    readonly activeColor = computed(() => this.selectedAnnotation()?.color ?? this.color() ?? this.defaultColor());

    readonly activeStrokeWidth = computed(() => {
        const selected = this.selectedAnnotation();
        return selected ? Math.round(selected.strokeWidth) : (this.strokeWidth() ?? this.defaultStrokeWidth());
    });

    readonly activeFill = computed(() => {
        const selected = this.selectedAnnotation();
        return selected ? !!selected.fill : this.fill();
    });

    readonly activeFont = computed(() => this.selectedAnnotation()?.fontFamily ?? this.fontFamily() ?? this.fonts()[0]?.value ?? 'sans-serif');

    readonly activeFontSize = computed(() => {
        const selected = this.selectedAnnotation();
        if (selected?.fontSize) return Math.round(selected.fontSize);
        if (this.fontSize()) return this.fontSize()!;
        const size = this.editedSize();
        return size ? Math.max(12, Math.round(Math.min(size.width, size.height) / 16)) : 32;
    });

    readonly description = computed(() => {
        const size = this.editedSize();
        if (this.status() !== 'loaded' || !size) return '';
        const parts = [format(this.labelOf('description'), size.width, size.height)];
        if (this.alt()) parts.unshift(this.alt()!);
        const annotations = this.current().annotations;
        if (annotations.length) {
            const names = annotations.map((annotation, index) => this.annotationName(annotation, index));
            const list = isEnglishLocale(this.textLocale()) ? names.join(', ') : formatList(names, this.textLocale());
            parts.push(formatMessage(this.labelOf('annotationsDescription'), { 0: annotations.length, 1: list, count: annotations.length, list }, this.textLocale()));
        }
        return parts.join(' ');
    });

    readonly errorContext = computed<ImageEditorErrorTemplateContext>(() => ({ $implicit: this.loadedSource, reason: this.errorReason(), reload: () => this.reload() }));

    readonly dataP = computed(() =>
        this.cn({
            [this.status()]: true,
            disabled: this.disabled(),
            panel: !!this.tool(),
            dragover: this.dragOver()
        })
    );

    private loadedSource: ImageEditorSource = undefined;

    private loadToken = 0;

    private lastEmittedState: ImageEditorState | null = null;

    private lastCoalesce: string | null = null;

    private cache = new OperationCache();

    private preview: { base: Drawable; adjustments: ImageEditorAdjustments; size: Size; canvas: HTMLCanvasElement; pixelated?: HTMLCanvasElement } | null = null;

    private resizeObserver?: ResizeObserver;

    private frame = 0;

    private pointers = new Map<number, Point>();

    private drag: Drag | null = null;

    private pinch: { distance: number; scale: number; center: Point; pan: Point } | null = null;

    private cropSourceScale = 1;

    private announceToggle = false;

    private toolbarActive = 0;

    /******************** Public methods ********************/

    /**
     * Loads an image, as the src input does; for instance a File from a custom file picker.
     * @param {ImageEditorSource} source - The image.
     * @group Method
     */
    load(source: ImageEditorSource) {
        this.loadSource(source);
    }

    /**
     * Opens the file dialog of the browser to choose an image.
     * @group Method
     */
    open() {
        if (this.disabled()) return;
        this.fileInputViewChild()?.nativeElement.click();
    }

    /**
     * Loads the source again, for instance after an error.
     * @group Method
     */
    reload() {
        this.loadSource(this.loadedSource);
    }

    /**
     * Undoes the last edit.
     * @group Method
     */
    undo() {
        const { entries, index } = this.history();
        if (index <= 0) return;
        const label = entries[index].label;
        this.moveHistory(index - 1, format(this.labelOf('undone'), label));
    }

    /**
     * Redoes the last undone edit.
     * @group Method
     */
    redo() {
        const { entries, index } = this.history();
        if (index >= entries.length - 1) return;
        this.moveHistory(index + 1, format(this.labelOf('redone'), entries[index + 1].label));
    }

    /**
     * Removes every edit; the reset itself can be undone.
     * @group Method
     */
    reset() {
        this.selectedId.set(null);
        this.commit(emptyState(), this.labelOf('reset'));
        this.announce(this.labelOf('resetDone'));
    }

    /**
     * Rotates the image clockwise by an angle in degrees; consecutive rotations merge.
     * @param {number} degrees - Degrees, negative to rotate counterclockwise.
     * @group Method
     */
    rotate(degrees: number) {
        const last = this.current().operations.at(-1);
        const angle = (last?.type === 'rotate' ? last.angle : 0) + degrees;
        this.setTrailingRotation(angle, this.labelOf(degrees < 0 ? 'rotateLeft' : 'rotateRight'));
        this.announce(format(this.labelOf('rotated'), Math.round(normalizeAngle(angle) * 10) / 10));
    }

    /**
     * Flips the image; flipping twice in a row cancels the flip.
     * @param {'horizontal' | 'vertical'} direction - Axis of the flip.
     * @group Method
     */
    flip(direction: 'horizontal' | 'vertical') {
        const state = this.current();
        const last = state.operations.at(-1);
        const op: ImageEditorOperation = { type: 'flip', direction };
        const before = this.editedSize();
        if (!before) return;
        const annotations = state.annotations.map((annotation) => transformAnnotation(annotation, op, before));
        const operations = last?.type === 'flip' && last.direction === direction ? state.operations.slice(0, -1) : [...state.operations, op];
        this.commit({ ...state, operations, annotations }, this.labelOf(direction === 'horizontal' ? 'flipHorizontal' : 'flipVertical'));
        this.announce(this.labelOf(direction === 'horizontal' ? 'flippedHorizontal' : 'flippedVertical'));
    }

    /**
     * Crops the edited image to a rectangle in its pixels.
     * @param {ImageEditorRect} rect - The area to keep.
     * @param {'rect' | 'circle'} shape - `circle` keeps the inscribed ellipse.
     * @group Method
     */
    crop(rect: ImageEditorRect, shape: 'rect' | 'circle' = 'rect') {
        const size = this.editedSize();
        if (!size) return;
        const x = clamp(Math.round(rect.x), 0, size.width - 1);
        const y = clamp(Math.round(rect.y), 0, size.height - 1);
        const width = clamp(Math.round(rect.width), 1, size.width - x);
        const height = clamp(Math.round(rect.height), 1, size.height - y);
        this.pushOperation({ type: 'crop', x, y, width, height, ...(shape === 'circle' ? { shape } : {}) }, this.labelOf('crop'));
        this.announce(format(this.labelOf('cropped'), width, height));
    }

    /**
     * Scales the edited image to a size in pixels.
     * @param {number} width - Width in pixels.
     * @param {number} height - Height in pixels.
     * @group Method
     */
    resize(width: number, height: number) {
        const size = this.editedSize();
        if (!size || !(width > 0) || !(height > 0)) return;
        const w = Math.round(width);
        const h = Math.round(height);
        if (w === size.width && h === size.height) return;
        this.pushOperation({ type: 'resize', width: w, height: h }, this.labelOf('resize'));
        this.announce(format(this.labelOf('resized'), w, h));
    }

    /**
     * Changes some adjustments.
     * @param {Partial<ImageEditorAdjustments>} adjustments - The adjustments to change.
     * @group Method
     */
    setAdjustments(adjustments: Partial<ImageEditorAdjustments>) {
        const state = this.current();
        this.commit({ ...state, adjustments: { ...state.adjustments, ...adjustments } }, this.labelOf('adjustmentsChanged'));
    }

    /**
     * Applies a filter preset by name; its adjustments replace the current ones.
     * @param {string} name - Name of the preset.
     * @group Method
     */
    applyFilter(name: string) {
        const preset = this.filterPresetsList().find((item) => item.name === name);
        if (!preset) return;
        const state = this.current();
        this.commit({ ...state, adjustments: { ...NEUTRAL_ADJUSTMENTS, ...preset.adjustments }, filter: preset.name === 'none' ? null : preset.name }, this.labelOf('filters'));
        this.announce(format(this.labelOf('filterApplied'), this.presetLabel(preset.label)));
    }

    /**
     * Adds an annotation and selects it.
     * @param {Omit<ImageEditorAnnotation, 'id'> & { id?: string }} annotation - The annotation.
     * @returns {string} Its identifier.
     * @group Method
     */
    addAnnotation(annotation: Omit<ImageEditorAnnotation, 'id'> & { id?: string }): string {
        const item: ImageEditorAnnotation = { ...annotation, id: annotation.id ?? newId() } as ImageEditorAnnotation;
        const state = this.current();
        this.commit({ ...state, annotations: [...state.annotations, item] }, this.labelOf(item.type));
        this.selectedId.set(item.id);
        this.announce(format(this.labelOf('annotationAdded'), this.labelOf(item.type)));
        return item.id;
    }

    /**
     * Removes an annotation.
     * @param {string} id - Identifier of the annotation.
     * @group Method
     */
    removeAnnotation(id: string) {
        const state = this.current();
        const annotation = state.annotations.find((item) => item.id === id);
        if (!annotation) return;
        this.commit({ ...state, annotations: state.annotations.filter((item) => item.id !== id) }, this.labelOf('deleteAnnotation'));
        if (this.selectedId() === id) this.selectedId.set(null);
        this.announce(format(this.labelOf('annotationDeleted'), this.labelOf(annotation.type)));
    }

    /**
     * Zooms in by a quarter.
     * @group Method
     */
    zoomIn() {
        this.zoomTo(this.viewScale() * 1.25);
    }

    /**
     * Zooms out by a fifth.
     * @group Method
     */
    zoomOut() {
        this.zoomTo(this.viewScale() / 1.25);
    }

    /**
     * Fits the image in the stage.
     * @group Method
     */
    zoomToFit() {
        this.zoomMode.set('fit');
        this.pan.set({ x: 0, y: 0 });
        this.announce(format(this.labelOf('zoomLevel'), this.zoomPercent()));
    }

    /**
     * Sets the zoom, 1 being the actual size, around a point of the stage relative to its center.
     * @param {number} scale - The zoom.
     * @param {ImageEditorPoint} anchor - The point that stays in place, the center by default.
     * @group Method
     */
    zoomTo(scale: number, anchor: Point = { x: 0, y: 0 }) {
        const min = Math.min(this.fitScale(), 0.1);
        const next = clamp(scale, min, Math.max(min, this.maxZoom() || 8));
        const ratio = next / this.viewScale();
        const pan = this.pan();
        this.zoomMode.set(Math.abs(next - this.fitScale()) < 1e-6 ? 'fit' : next);
        this.pan.set(this.clampPan({ x: anchor.x - (anchor.x - pan.x) * ratio, y: anchor.y - (anchor.y - pan.y) * ratio }));
        this.announce(format(this.labelOf('zoomLevel'), this.zoomPercent()));
    }

    /**
     * Draws the edited image at full resolution, or at the given size, on a new canvas. Browser only.
     * @param {ImageEditorExportSize} size - Size of the image.
     * @returns {HTMLCanvasElement} The canvas.
     * @group Method
     */
    toCanvas(size: ImageEditorExportSize = {}): HTMLCanvasElement {
        const original = this.original();
        const edited = this.editedSize();
        if (!this.isBrowser || !original || !edited || this.status() !== 'loaded') {
            throw new Error('ImageEditor: there is no loaded image.');
        }
        return renderState(original.image, original.size, this.history().entries[this.history().index].state, exportSize(edited, size), this.factory, this.cache, size.background);
    }

    /**
     * Gives the edited image as a Blob.
     * @param {string} type - Mime type.
     * @param {number} quality - Quality of a lossy type, from 0 to 1.
     * @param {ImageEditorExportSize} size - Size of the image.
     * @returns {Promise<Blob>} The image.
     * @group Method
     */
    toBlob(type = 'image/png', quality?: number, size: ImageEditorExportSize = {}): Promise<Blob> {
        return new Promise<Blob>((resolve, reject) => {
            try {
                const canvas = this.toCanvas({ ...size, background: size.background ?? this.defaultBackground(type) });
                canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('ImageEditor: the image could not be created.'))), type, quality);
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Gives the edited image as a data URL.
     * @param {string} type - Mime type.
     * @param {number} quality - Quality of a lossy type, from 0 to 1.
     * @param {ImageEditorExportSize} size - Size of the image.
     * @returns {string} The data URL.
     * @group Method
     */
    toDataURL(type = 'image/png', quality?: number, size: ImageEditorExportSize = {}): string {
        return this.toCanvas({ ...size, background: size.background ?? this.defaultBackground(type) }).toDataURL(type, quality);
    }

    /**
     * Downloads the edited image.
     * @param {string} filename - Name of the file; the extension of the type is added when missing.
     * @param {string} type - Mime type.
     * @param {number} quality - Quality of a lossy type, from 0 to 1.
     * @param {ImageEditorExportSize} size - Size of the image.
     * @group Method
     */
    async download(filename?: string, type?: string, quality?: number, size?: ImageEditorExportSize) {
        const options = this.exportOptions() ?? {};
        const mime = type ?? options.type ?? 'image/png';
        const blob = await this.toBlob(mime, quality ?? options.quality, size ?? options);
        const extension = mime.split('/')[1]?.replace('jpeg', 'jpg').replace('svg+xml', 'svg') || 'png';
        const name = filename ?? this.filename() ?? 'image';
        const url = URL.createObjectURL(blob);
        const link = this.document.createElement('a');
        link.href = url;
        link.download = /\.[a-z0-9]+$/i.test(name) ? name : `${name}.${extension}`;
        link.style.display = 'none';
        this.document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /**
     * Exports the edited image with the export options and emits it with onSave.
     * @returns {Promise<ImageEditorSaveEvent>} The save event.
     * @group Method
     */
    async save(): Promise<ImageEditorSaveEvent> {
        const options = this.exportOptions() ?? {};
        const type = options.type ?? 'image/png';
        const canvasSize = exportSize(this.editedSize() ?? { width: 1, height: 1 }, options);
        const blob = await this.toBlob(type, options.quality, options);
        const event: ImageEditorSaveEvent = { blob, width: canvasSize.width, height: canvasSize.height, type: blob.type || type, state: this.history().entries[this.history().index].state };
        this.onSave.emit(event);
        return event;
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof ImageEditorLabels): string {
        return this.mergedLabels()[key] ?? String(key);
    }

    presetLabel(label: string): string {
        const labels = this.mergedLabels() as unknown as Record<string, string>;
        return labels[label] ?? label;
    }

    icon(name: string) {
        return ICONS[name] ?? '';
    }

    adjustmentRange(key: keyof ImageEditorAdjustments) {
        return ADJUSTMENT_RANGES[key];
    }

    annotationName(annotation: ImageEditorAnnotation, index: number) {
        const name = this.labelOf(annotation.type);
        if (annotation.type === 'text' && annotation.text) {
            const text = annotation.text.replace(/\s+/g, ' ').trim();
            return `${name} "${text.length > 24 ? text.slice(0, 24) + '…' : text}"`;
        }
        return `${name} ${index + 1}`;
    }

    isItemDisabled(id: string) {
        if (this.disabled()) return id !== 'zoomIn' && id !== 'zoomOut' && id !== 'fit' && id !== 'actualSize' ? true : this.status() !== 'loaded';
        switch (id) {
            case 'open':
                return false;
            case 'undo':
                return !this.canUndo() || this.status() !== 'loaded';
            case 'redo':
                return !this.canRedo() || this.status() !== 'loaded';
            case 'reset':
                return this.status() !== 'loaded' || (this.history().index === 0 && this.isEmptyState(this.current()));
            default:
                return this.status() !== 'loaded';
        }
    }

    onToolbarItem(id: string) {
        if (this.isItemDisabled(id)) return;
        if (TOOLS.includes(id as ImageEditorTool)) {
            this.tool.set(this.tool() === id ? null : (id as ImageEditorTool));
            if (this.tool() !== 'annotate') this.selectedId.set(null);
            return;
        }
        switch (id) {
            case 'open':
                this.open();
                break;
            case 'undo':
                this.undo();
                break;
            case 'redo':
                this.redo();
                break;
            case 'reset':
                this.reset();
                break;
            case 'zoomIn':
                this.zoomIn();
                break;
            case 'zoomOut':
                this.zoomOut();
                break;
            case 'fit':
                this.zoomToFit();
                break;
            case 'actualSize':
                this.zoomTo(1);
                break;
            case 'download':
                this.download().catch(() => undefined);
                break;
            case 'save':
                this.save().catch(() => undefined);
                break;
        }
    }

    closeTool() {
        const tool = this.tool();
        this.tool.set(null);
        this.selectedId.set(null);
        if (tool) {
            const button = this.toolbarViewChild()?.nativeElement.querySelector<HTMLElement>(`[data-p-item="${tool}"]`);
            (button ?? this.stageViewChild()?.nativeElement)?.focus();
        }
    }

    onTransformAction(action: 'rotateLeft' | 'rotateRight' | 'flipHorizontal' | 'flipVertical') {
        if (action === 'rotateLeft') this.rotate(-90);
        else if (action === 'rotateRight') this.rotate(90);
        else this.flip(action === 'flipHorizontal' ? 'horizontal' : 'vertical');
    }

    straighten(value: number) {
        if (typeof value !== 'number' || isNaN(value)) return;
        const last = this.current().operations.at(-1);
        const quarter = last?.type === 'rotate' ? 90 * Math.round(last.angle / 90) : 0;
        this.setTrailingRotation(quarter + value, this.labelOf('straighten'), 'straighten');
    }

    setAdjustment(key: keyof ImageEditorAdjustments, value: number) {
        if (typeof value !== 'number' || isNaN(value)) return;
        const state = this.current();
        if (state.adjustments[key] === value) return;
        this.commit({ ...state, adjustments: { ...state.adjustments, [key]: value } }, this.labelOf(key), `adjust:${key}`);
    }

    resetAdjustments() {
        const state = this.current();
        this.commit({ ...state, adjustments: { ...NEUTRAL_ADJUSTMENTS }, filter: null }, this.labelOf('resetAdjustments'));
    }

    readonly selectFilterAt = (index: number) => {
        const preset = this.filterPresetsList()[index];
        if (preset) this.applyFilter(preset.name);
    };

    readonly selectCropPreset = (index: number) => {
        this.cropPresetIndex.set(index);
        const size = this.cropImageSize;
        if (size) this.cropRect.set(this.presetRect(size));
    };

    readonly selectDrawModeAt = (index: number) => {
        this.drawMode.set(DRAW_MODES[index]);
    };

    setResizeWidth(value: number | null) {
        const size = this.editedSize();
        if (!value || !size) return;
        this.resizeWidth.set(value);
        if (this.lockRatio()) this.resizeHeight.set(Math.max(1, Math.round((value * size.height) / size.width)));
    }

    setResizeHeight(value: number | null) {
        const size = this.editedSize();
        if (!value || !size) return;
        this.resizeHeight.set(value);
        if (this.lockRatio()) this.resizeWidth.set(Math.max(1, Math.round((value * size.width) / size.height)));
    }

    applyResize() {
        this.resize(this.resizeWidth(), this.resizeHeight());
    }

    /**
     * Changes the style of the selected annotation, or of the next ones.
     */
    setStyle(style: { color?: string; strokeWidth?: number; fill?: boolean; fontFamily?: string; fontSize?: number }) {
        if (style.color !== undefined) this.color.set(style.color);
        if (style.strokeWidth !== undefined) this.strokeWidth.set(style.strokeWidth);
        if (style.fill !== undefined) this.fill.set(style.fill);
        if (style.fontFamily !== undefined) this.fontFamily.set(style.fontFamily);
        if (style.fontSize !== undefined && style.fontSize) this.fontSize.set(style.fontSize);
        const selected = this.selectedAnnotation();
        if (!selected) return;
        let next: ImageEditorAnnotation = { ...selected };
        if (style.color !== undefined && style.color) {
            next.color = style.color;
            if (next.fill) next.fill = this.fillOf(style.color);
        }
        if (style.strokeWidth !== undefined && style.strokeWidth > 0) next.strokeWidth = style.strokeWidth;
        if (style.fill !== undefined) next.fill = style.fill ? this.fillOf(next.color) : null;
        if (style.fontFamily !== undefined) next.fontFamily = style.fontFamily;
        if (style.fontSize !== undefined && style.fontSize > 0) next.fontSize = style.fontSize;
        if (next.type === 'text') next = this.fitText(next);
        this.replaceAnnotation(next, this.labelOf('annotationChanged'), `style:${selected.id}:${Object.keys(style).join()}`);
    }

    setText(text: string) {
        const selected = this.selectedAnnotation();
        if (!selected || selected.type !== 'text') return;
        this.replaceAnnotation(this.fitText({ ...selected, text }), this.labelOf('annotationChanged'), `text:${selected.id}`);
    }

    selectAnnotation(id: string | null, announce = false) {
        this.selectedId.set(id);
        const annotation = this.selectedAnnotation();
        if (annotation) {
            const bounds = annotationBounds(annotation);
            if (announce) this.announce(format(this.labelOf('annotationSelected'), this.labelOf(annotation.type), Math.round(bounds.x), Math.round(bounds.y)));
        }
    }

    /**
     * Adds an annotation of the drawing mode in the middle of the visible part of the image.
     */
    addDefaultAnnotation() {
        const mode = this.drawMode();
        const size = this.editedSize();
        if (!size) return;
        if (mode === 'select') return;
        if (mode === 'pen') {
            this.announce(this.labelOf('penNeedsPointer'));
            return;
        }
        const center = this.visibleCenter();
        const side = Math.max(16, Math.round(Math.min(size.width, size.height) / 4));
        const base = this.newAnnotation(mode as ImageEditorAnnotationType, center);
        let annotation: ImageEditorAnnotation;
        if (mode === 'line' || mode === 'arrow') {
            annotation = {
                ...base,
                points: [
                    { x: center.x - side / 2, y: center.y + side / 4 },
                    { x: center.x + side / 2, y: center.y - side / 4 }
                ]
            };
        } else if (mode === 'text') {
            annotation = this.fitText({ ...base, text: this.labelOf('defaultText'), x: center.x, y: center.y });
            annotation = { ...annotation, x: center.x - (annotation.width ?? 0) / 2, y: center.y - (annotation.height ?? 0) / 2 };
        } else {
            annotation = { ...base, x: center.x - side / 2, y: center.y - side / 3, width: side, height: (side * 2) / 3 };
        }
        this.addAnnotation(annotation);
    }

    /******************** Keyboard ********************/

    onHostKeyDown(event: KeyboardEvent) {
        if (!(event.ctrlKey || event.metaKey) || event.altKey || this.status() !== 'loaded' || this.disabled()) return;
        const target = event.target as HTMLElement | null;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
        const key = event.key.toLowerCase();
        if (key === 'z' && !event.shiftKey) {
            event.preventDefault();
            if (this.cropping()) this.tool.set(null);
            this.undo();
        } else if ((key === 'z' && event.shiftKey) || key === 'y') {
            event.preventDefault();
            if (this.cropping()) this.tool.set(null);
            this.redo();
        }
    }

    onStageKeyDown(event: KeyboardEvent) {
        if (this.status() !== 'loaded' || this.disabled() || event.ctrlKey || event.metaKey) return;
        const arrows: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };
        const arrow = arrows[event.key];
        const annotating = this.tool() === 'annotate';
        const selected = annotating ? this.selectedAnnotation() : null;
        if (arrow && selected) {
            const step = ((this.keyboardStep() || 8) * (event.shiftKey ? 10 : 1)) / this.viewScale();
            let next: ImageEditorAnnotation;
            let message: string;
            if (event.altKey) {
                if (selected.type === 'pen') {
                    next = scaleStroke(selected, arrow.x * step, arrow.y * step);
                } else if (selected.type === 'line' || selected.type === 'arrow') {
                    next = resizeAnnotation(selected, 'end', arrow.x * step, arrow.y * step);
                } else {
                    next = resizeAnnotation(selected, 'se', arrow.x * step, arrow.y * step);
                }
                const bounds = annotationBounds(next);
                message = isBoxAnnotation(next) ? format(this.labelOf('annotationResized'), Math.round(next.width ?? 0), Math.round(next.height ?? 0)) : format(this.labelOf('annotationResized'), Math.round(bounds.width), Math.round(bounds.height));
                this.replaceAnnotation(next, this.labelOf('annotationChanged'), `resize:${selected.id}`);
            } else {
                next = moveAnnotation(selected, arrow.x * step, arrow.y * step);
                const bounds = annotationBounds(next);
                message = format(this.labelOf('annotationMoved'), Math.round(bounds.x), Math.round(bounds.y));
                this.replaceAnnotation(next, this.labelOf('annotationChanged'), `move:${selected.id}`);
            }
            event.preventDefault();
            this.announce(message);
            return;
        }
        if (arrow) {
            const step = event.shiftKey ? 200 : 40;
            const pan = this.pan();
            const next = this.clampPan({ x: pan.x - arrow.x * step, y: pan.y - arrow.y * step });
            if (next.x !== pan.x || next.y !== pan.y) {
                event.preventDefault();
                this.pan.set(next);
            }
            return;
        }
        switch (event.key) {
            case '+':
            case '=':
                this.zoomIn();
                break;
            case '-':
            case '_':
                this.zoomOut();
                break;
            case '0':
                this.zoomToFit();
                break;
            case '1':
                this.zoomTo(1);
                break;
            case ']':
            case '[': {
                if (!annotating) return;
                const annotations = this.current().annotations;
                if (!annotations.length) return;
                const index = annotations.findIndex((annotation) => annotation.id === this.selectedId());
                const next = event.key === ']' ? (index + 1) % annotations.length : index <= 0 ? annotations.length - 1 : index - 1;
                this.selectAnnotation(annotations[next].id, true);
                break;
            }
            case 'Delete':
            case 'Backspace':
                if (!selected) return;
                this.removeAnnotation(selected.id);
                break;
            case 'Escape':
                if (!annotating) return;
                if (selected) this.selectedId.set(null);
                else this.closeTool();
                break;
            case 'Enter':
                if (!annotating) return;
                this.addDefaultAnnotation();
                break;
            default:
                return;
        }
        event.preventDefault();
    }

    onPanelKeyDown(event: KeyboardEvent) {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        const target = event.target as HTMLElement | null;
        // an open overlay of a select or a color picker closes first
        if (target?.closest('[aria-expanded="true"]')) return;
        event.preventDefault();
        this.closeTool();
    }

    /**
     * Arrow keys move the checked radio of a radio group.
     */
    onRadioKeyDown(event: KeyboardEvent, count: number, current: number, select: (index: number) => void) {
        const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let next: number;
        if (event.key in keys) {
            const direction = keys[event.key] * (this.isRtl() && (event.key === 'ArrowRight' || event.key === 'ArrowLeft') ? -1 : 1);
            next = ((current < 0 ? 0 : current) + direction + count) % count;
        } else if (event.key === 'Home') {
            next = 0;
        } else if (event.key === 'End') {
            next = count - 1;
        } else {
            return;
        }
        event.preventDefault();
        select(next);
        const group = event.currentTarget as HTMLElement;
        queueMicrotask(() => group.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus());
    }

    onToolbarKeyDown(event: KeyboardEvent) {
        const items = this.toolbarFocusables();
        if (!items.length) return;
        const target = event.target as HTMLElement;
        let index = items.indexOf(target);
        if (index < 0) return;
        const forward = this.isRtl() ? 'ArrowLeft' : 'ArrowRight';
        const backward = this.isRtl() ? 'ArrowRight' : 'ArrowLeft';
        if (event.key === forward) index = (index + 1) % items.length;
        else if (event.key === backward) index = (index - 1 + items.length) % items.length;
        else if (event.key === 'Home') index = 0;
        else if (event.key === 'End') index = items.length - 1;
        else return;
        event.preventDefault();
        this.toolbarActive = index;
        this.syncToolbarTabindex();
        items[index].focus();
    }

    onToolbarFocusIn(event: FocusEvent) {
        const index = this.toolbarFocusables().indexOf(event.target as HTMLElement);
        if (index >= 0 && index !== this.toolbarActive) {
            this.toolbarActive = index;
            this.syncToolbarTabindex();
        }
    }

    private toolbarFocusables(): HTMLElement[] {
        const toolbar = this.toolbarViewChild()?.nativeElement;
        if (!toolbar) return [];
        return Array.from(toolbar.querySelectorAll<HTMLElement>('button, a[href], input, select, [data-p-toolbar-focusable]')).filter((element) => !(element as HTMLButtonElement).disabled);
    }

    /**
     * One item of the toolbar is in the tab sequence: the last one focused.
     */
    private syncToolbarTabindex() {
        const items = this.toolbarFocusables();
        if (!items.length) return;
        const active = Math.min(this.toolbarActive, items.length - 1);
        items.forEach((item, index) => {
            const value = index === active ? '0' : '-1';
            if (item.getAttribute('tabindex') !== value) item.setAttribute('tabindex', value);
        });
    }

    private isRtl() {
        const host = this.el?.nativeElement as HTMLElement | undefined;
        return !!host && this.isBrowser && getComputedStyle(host).direction === 'rtl';
    }

    /******************** Pointer ********************/

    onPointerDown(event: PointerEvent) {
        if (this.status() !== 'loaded' || this.disabled() || (event.pointerType === 'mouse' && event.button !== 0)) return;
        const stage = this.stageViewChild()!.nativeElement;
        try {
            stage.setPointerCapture?.(event.pointerId);
        } catch {
            // a synthetic pointer can not be captured
        }
        stage.focus({ preventScroll: true });
        this.pointers.set(event.pointerId, this.stagePoint(event));
        if (this.pointers.size === 2) {
            // a second finger: pinch zoom instead of drawing
            this.cancelDrag();
            const [a, b] = Array.from(this.pointers.values());
            this.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: this.viewScale(), center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, pan: this.pan() };
            return;
        }
        if (this.pointers.size > 2) return;
        event.preventDefault();
        const point = this.imagePoint(event);
        if (this.tool() === 'annotate') {
            const tolerance = 6 / this.viewScale();
            const selected = this.selectedAnnotation();
            if (selected) {
                const handle = annotationHandles(selected).find((item) => Math.hypot(item.point.x - point.x, item.point.y - point.y) <= tolerance * 1.5);
                if (handle) {
                    this.drag = { kind: 'resize', pointerId: event.pointerId, start: point, annotation: selected, handle: handle.handle };
                    return;
                }
            }
            const mode = this.drawMode();
            if (mode === 'select') {
                const hit = [...this.current().annotations].reverse().find((annotation) => hitTest(annotation, point, tolerance));
                if (hit) {
                    this.selectAnnotation(hit.id);
                    this.drag = { kind: 'move', pointerId: event.pointerId, start: point, annotation: hit, moved: false };
                    return;
                }
                this.selectedId.set(null);
            } else {
                const annotation = this.newAnnotation(mode, point);
                this.selectedId.set(null);
                this.drag = { kind: 'draw', pointerId: event.pointerId, start: point, annotation, moved: false };
                if (mode !== 'text') this.draft.set({ ...this.committed(), annotations: [...this.committed().annotations, annotation] });
                return;
            }
        }
        this.drag = { kind: 'pan', pointerId: event.pointerId, start: this.stagePoint(event), pan: this.pan() };
    }

    onPointerMove(event: PointerEvent) {
        if (this.pointers.has(event.pointerId)) this.pointers.set(event.pointerId, this.stagePoint(event));
        if (this.pinch && this.pointers.size >= 2) {
            const [a, b] = Array.from(this.pointers.values());
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
            const pinch = this.pinch;
            const min = Math.min(this.fitScale(), 0.1);
            const scale = clamp((pinch.scale * distance) / (pinch.distance || 1), min, Math.max(min, this.maxZoom() || 8));
            const ratio = scale / pinch.scale;
            this.zoomMode.set(scale);
            this.pan.set(this.clampPan({ x: center.x - (pinch.center.x - pinch.pan.x) * ratio, y: center.y - (pinch.center.y - pinch.pan.y) * ratio }));
            return;
        }
        const drag = this.drag;
        if (!drag || drag.pointerId !== event.pointerId) return;
        if (drag.kind === 'pan') {
            const point = this.stagePoint(event);
            this.pan.set(this.clampPan({ x: drag.pan.x + point.x - drag.start.x, y: drag.pan.y + point.y - drag.start.y }));
            return;
        }
        const point = this.imagePoint(event);
        const dx = point.x - drag.start.x;
        const dy = point.y - drag.start.y;
        const committed = this.committed();
        if (drag.kind === 'move') {
            drag.moved = drag.moved || Math.hypot(dx, dy) * this.viewScale() > 2;
            if (!drag.moved) return;
            this.draft.set(this.withAnnotation(committed, moveAnnotation(drag.annotation, dx, dy)));
        } else if (drag.kind === 'resize') {
            this.draft.set(this.withAnnotation(committed, resizeAnnotation(drag.annotation, drag.handle, dx, dy, 2)));
        } else if (drag.kind === 'draw') {
            drag.moved = drag.moved || Math.hypot(dx, dy) * this.viewScale() > 2;
            const annotation = this.drawTo(drag.annotation, drag.start, point, event.shiftKey);
            drag.annotation = annotation;
            if (annotation.type !== 'text') this.draft.set({ ...committed, annotations: [...committed.annotations, annotation] });
        }
    }

    onPointerUp(event: PointerEvent, cancel = false) {
        this.pointers.delete(event.pointerId);
        if (this.pinch) {
            if (this.pointers.size < 2) this.pinch = null;
            return;
        }
        const drag = this.drag;
        if (!drag || drag.pointerId !== event.pointerId) return;
        this.drag = null;
        const draft = this.draft();
        if (cancel) {
            this.draft.set(null);
            return;
        }
        if (drag.kind === 'move' || drag.kind === 'resize') {
            if (draft && draft !== this.committed()) {
                this.commit(draft, this.labelOf('annotationChanged'));
            } else {
                this.draft.set(null);
            }
            if (drag.kind === 'move' && !drag.moved) {
                this.selectAnnotation(drag.annotation.id, true);
            }
        } else if (drag.kind === 'draw') {
            this.draft.set(null);
            const annotation = drag.annotation;
            if (annotation.type === 'text') {
                const text = this.fitText({ ...annotation, text: this.labelOf('defaultText'), x: drag.start.x, y: drag.start.y });
                this.addAnnotation(text);
                return;
            }
            const bounds = annotationBounds(annotation);
            if (!drag.moved && annotation.type !== 'pen') return;
            if (annotation.type !== 'pen' && Math.max(bounds.width, bounds.height) * this.viewScale() < 3) return;
            this.addAnnotation(annotation);
        }
    }

    onWheel(event: WheelEvent) {
        if (this.status() !== 'loaded') return;
        if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            const speed = event.deltaMode === 1 ? 0.05 : event.deltaMode === 2 ? 1 : 0.002;
            this.zoomAt(this.viewScale() * Math.exp(-event.deltaY * speed), this.stagePoint(event));
            return;
        }
        const pan = this.pan();
        const next = this.clampPan({ x: pan.x - event.deltaX, y: pan.y - event.deltaY });
        if (next.x !== pan.x || next.y !== pan.y) {
            event.preventDefault();
            this.pan.set(next);
        }
    }

    onDragOver(event: DragEvent) {
        if (this.disabled() || !Array.from(event.dataTransfer?.types ?? []).includes('Files')) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
        this.dragOver.set(true);
    }

    onDrop(event: DragEvent) {
        this.dragOver.set(false);
        if (this.disabled()) return;
        const file = Array.from(event.dataTransfer?.files ?? []).find((item) => item.type.startsWith('image/'));
        if (!file) return;
        event.preventDefault();
        this.loadSource(file);
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (file) this.loadSource(file);
    }

    /******************** Crop ********************/

    private cropImageSize: Size | null = null;

    onCropperLoad(event: ImageCropperImageLoadEvent) {
        this.cropImageSize = { width: event.naturalWidth, height: event.naturalHeight };
        this.cropRect.set(this.presetRect(this.cropImageSize));
    }

    /**
     * Applies the crop of the crop tool and closes it.
     */
    applyCrop() {
        const rect = this.cropRect();
        const size = this.editedSize();
        if (!rect || !size) return;
        const scale = this.cropSourceScale;
        this.crop({ x: rect.x * scale, y: rect.y * scale, width: rect.width * scale, height: rect.height * scale }, this.cropPreset().shape === 'circle' ? 'circle' : 'rect');
        this.tool.set(null);
        queueMicrotask(() => this.stageViewChild()?.nativeElement.focus({ preventScroll: true }));
    }

    private presetRect(size: Size): ImageCropperCrop {
        const ratio = this.cropRatio();
        if (ratio === 'free' || !(ratio > 0)) return { x: 0, y: 0, width: size.width, height: size.height };
        const width = Math.min(size.width, size.height * ratio);
        const height = width / ratio;
        return { x: (size.width - width) / 2, y: (size.height - height) / 2, width, height };
    }

    private prepareCrop() {
        const preview = this.previewCanvas();
        const size = this.editedSize();
        if (!preview || !size) return;
        this.cropRect.set(null);
        this.cropImageSize = null;
        const canvas = this.factory(preview.canvas.width, preview.canvas.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(preview.canvas, 0, 0);
        this.drawAnnotationsOn(context, preview, this.current().annotations, canvas.width / size.width);
        this.cropSourceScale = size.width / canvas.width;
        canvas.toBlob((blob) => {
            if (blob && this.cropping()) this.cropSource.set(blob);
        }, 'image/png');
    }

    /******************** Loading ********************/

    private async loadSource(src: ImageEditorSource) {
        const token = ++this.loadToken;
        this.loadedSource = src;
        this.dragOver.set(false);
        if (!this.isBrowser) {
            this.status.set(src ? 'loading' : 'empty');
            return;
        }
        if (!src) {
            this.releaseOriginal();
            this.status.set('empty');
            return;
        }
        this.status.set('loading');
        let image: Drawable;
        try {
            image = await this.decode(src);
        } catch (error) {
            if (token !== this.loadToken) return;
            this.fail('load', error);
            return;
        }
        if (token !== this.loadToken) {
            (image as ImageBitmap).close?.();
            return;
        }
        const size = { width: (image as HTMLImageElement).naturalWidth || image.width, height: (image as HTMLImageElement).naturalHeight || image.height };
        if (!size.width || !size.height) {
            this.fail('load', new Error('ImageEditor: the image is empty.'));
            return;
        }
        try {
            // a remote image without CORS taints the canvas: its pixels can not be read
            const probe = this.factory(1, 1).getContext('2d')!;
            probe.drawImage(image, 0, 0, 1, 1);
            probe.getImageData(0, 0, 1, 1);
        } catch (error) {
            this.fail('tainted', error);
            return;
        }
        this.releaseOriginal();
        this.original.set({ image, size });
        const initial = normalizeState(this.state());
        this.lastEmittedState = this.state() ?? null;
        this.history.set({ entries: [{ state: initial, label: '' }], index: 0 });
        this.draft.set(null);
        this.selectedId.set(null);
        this.zoomMode.set('fit');
        this.pan.set({ x: 0, y: 0 });
        this.lastCoalesce = null;
        this.status.set('loaded');
        this.measure();
        this.onImageLoad.emit({ width: size.width, height: size.height });
        this.announce(format(this.labelOf('loaded'), size.width, size.height));
    }

    private fail(reason: 'load' | 'tainted', error: unknown) {
        this.releaseOriginal();
        this.errorReason.set(reason);
        this.status.set('error');
        this.onImageError.emit({ src: this.loadedSource, reason, error });
    }

    private async decode(src: string | Blob): Promise<Drawable> {
        if (typeof src !== 'string') {
            if (typeof createImageBitmap === 'function') {
                return await createImageBitmap(src, { imageOrientation: 'from-image' });
            }
            const url = URL.createObjectURL(src);
            try {
                return await this.loadImage(url);
            } finally {
                URL.revokeObjectURL(url);
            }
        }
        return this.loadImage(src);
    }

    private loadImage(url: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const image = this.document.createElement('img');
            const crossOrigin = this.crossOrigin();
            if (crossOrigin && !url.startsWith('data:') && !url.startsWith('blob:')) image.crossOrigin = crossOrigin;
            image.onload = () => resolve(image);
            image.onerror = (event) => reject(event);
            image.src = url;
        });
    }

    private releaseOriginal() {
        const original = this.original();
        (original?.image as ImageBitmap | undefined)?.close?.();
        this.original.set(null);
        this.cache.clear();
        this.preview = null;
        this.filterThumbs.set({});
    }

    /******************** History ********************/

    private committed(): ImageEditorState {
        const { entries, index } = this.history();
        return entries[index].state;
    }

    private commit(state: ImageEditorState, label: string, coalesce?: string) {
        const { entries, index } = this.history();
        const kept = entries.slice(0, index + 1);
        if (coalesce && coalesce === this.lastCoalesce && kept.length > 1) {
            kept[kept.length - 1] = { state, label };
        } else {
            kept.push({ state, label });
        }
        const limit = Math.max(1, this.historyLimit() || 100);
        while (kept.length > limit + 1) kept.shift();
        this.lastCoalesce = coalesce ?? null;
        this.draft.set(null);
        this.history.set({ entries: kept, index: kept.length - 1 });
        this.emitState(state, label);
    }

    private moveHistory(index: number, message: string) {
        const entries = this.history().entries;
        this.lastCoalesce = null;
        this.draft.set(null);
        this.history.set({ entries, index });
        const state = entries[index].state;
        if (this.selectedId() && !state.annotations.some((annotation) => annotation.id === this.selectedId())) this.selectedId.set(null);
        this.emitState(state, message);
        this.announce(message);
    }

    private emitState(state: ImageEditorState, action: string) {
        this.lastEmittedState = state;
        this.state.set(state);
        this.onChange.emit({ state, action });
    }

    private isEmptyState(state: ImageEditorState) {
        return !state.operations.length && !state.annotations.length && ADJUSTMENT_KEYS.every((key) => !state.adjustments[key]);
    }

    private pushOperation(op: ImageEditorOperation, label: string) {
        const state = this.current();
        const before = this.editedSize();
        if (!before) return;
        this.commit({ ...state, operations: [...state.operations, op], annotations: state.annotations.map((annotation) => transformAnnotation(annotation, op, before)) }, label);
    }

    /**
     * Replaces the trailing rotation by a rotation of the given angle, so that consecutive rotations and the straighten slider make one operation.
     */
    private setTrailingRotation(angle: number, label: string, coalesce?: string) {
        const original = this.original();
        if (!original) return;
        const state = this.current();
        const last = state.operations.at(-1);
        let operations = state.operations;
        let annotations = state.annotations;
        let before = pipelineSize(original.size, operations);
        if (last?.type === 'rotate') {
            operations = operations.slice(0, -1);
            const rotated = before;
            before = pipelineSize(original.size, operations);
            annotations = annotations.map((annotation) => rotateAnnotation(annotation, -last.angle, rotated, before));
        }
        const normalized = normalizeAngle(angle);
        if (normalized !== 0) {
            const op: ImageEditorOperation = { type: 'rotate', angle: normalized };
            annotations = annotations.map((annotation) => transformAnnotation(annotation, op, before));
            operations = [...operations, op];
        }
        this.commit({ ...state, operations, annotations }, label, coalesce);
    }

    private withAnnotation(state: ImageEditorState, annotation: ImageEditorAnnotation): ImageEditorState {
        return { ...state, annotations: state.annotations.map((item) => (item.id === annotation.id ? annotation : item)) };
    }

    private replaceAnnotation(annotation: ImageEditorAnnotation, label: string, coalesce?: string) {
        this.commit(this.withAnnotation(this.committed(), annotation), label, coalesce);
    }

    /******************** Annotations ********************/

    private newAnnotation(type: ImageEditorAnnotationType, point: Point): ImageEditorAnnotation {
        const scale = this.viewScale();
        const color = this.color() ?? this.defaultColor();
        const annotation: ImageEditorAnnotation = { id: newId(), type, color, strokeWidth: (this.strokeWidth() ?? this.defaultStrokeWidth()) / scale };
        if (type === 'pen') annotation.points = [point];
        else if (type === 'line' || type === 'arrow') annotation.points = [point, point];
        else {
            Object.assign(annotation, { x: point.x, y: point.y, width: 0, height: 0, rotation: 0 });
            if ((type === 'rect' || type === 'ellipse') && this.fill()) annotation.fill = this.fillOf(color);
            if (type === 'text') Object.assign(annotation, { fontFamily: this.activeFont(), fontSize: this.activeFontSize(), text: '' });
        }
        return annotation;
    }

    private drawTo(annotation: ImageEditorAnnotation, start: Point, point: Point, constrain: boolean): ImageEditorAnnotation {
        switch (annotation.type) {
            case 'pen':
                return { ...annotation, points: [...(annotation.points ?? []), point] };
            case 'line':
            case 'arrow': {
                let end = point;
                if (constrain) {
                    // Shift snaps the angle to steps of 45 degrees
                    const angle = Math.round(Math.atan2(point.y - start.y, point.x - start.x) / (Math.PI / 4)) * (Math.PI / 4);
                    const length = Math.hypot(point.x - start.x, point.y - start.y);
                    end = { x: start.x + Math.cos(angle) * length, y: start.y + Math.sin(angle) * length };
                }
                return { ...annotation, points: [start, end] };
            }
            case 'text':
                return annotation;
            default: {
                let width = point.x - start.x;
                let height = point.y - start.y;
                if (constrain) {
                    const side = Math.max(Math.abs(width), Math.abs(height));
                    width = Math.sign(width || 1) * side;
                    height = Math.sign(height || 1) * side;
                }
                return { ...annotation, x: Math.min(start.x, start.x + width), y: Math.min(start.y, start.y + height), width: Math.abs(width), height: Math.abs(height) };
            }
        }
    }

    private fitText(annotation: ImageEditorAnnotation): ImageEditorAnnotation {
        const size = measureText(annotation.text ?? '', annotation.fontSize ?? 32, annotation.fontFamily ?? 'sans-serif', this.factory);
        // the box keeps its center
        const cx = (annotation.x ?? 0) + (annotation.width ?? 0) / 2;
        const cy = (annotation.y ?? 0) + (annotation.height ?? 0) / 2;
        const hasBox = (annotation.width ?? 0) > 0;
        return { ...annotation, width: size.width, height: size.height, x: hasBox ? cx - size.width / 2 : (annotation.x ?? 0), y: hasBox ? cy - size.height / 2 : (annotation.y ?? 0) };
    }

    private fillOf(color: string) {
        return /^#[0-9a-f]{6}$/i.test(color) ? `${color}59` : color;
    }

    private visibleCenter(): Point {
        const size = this.editedSize()!;
        const scale = this.viewScale();
        const pan = this.pan();
        return { x: clamp(size.width / 2 - pan.x / scale, 0, size.width), y: clamp(size.height / 2 - pan.y / scale, 0, size.height) };
    }

    /******************** Geometry ********************/

    private measure() {
        const stage = this.stageViewChild()?.nativeElement;
        if (!stage) return;
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        if (!width || !height) return;
        const current = this.stageSize();
        if (current && current.width === width && current.height === height) return;
        this.stageSize.set({ width, height });
        this.pan.set(this.clampPan(this.pan()));
    }

    private zoomAt(scale: number, point: Point) {
        const stage = this.stageSize();
        if (!stage) return;
        this.zoomTo(scale, { x: point.x - stage.width / 2, y: point.y - stage.height / 2 });
    }

    private clampPan(pan: Point): Point {
        const size = this.editedSize();
        const stage = this.stageSize();
        if (!size || !stage) return { x: 0, y: 0 };
        const scale = this.zoomMode() === 'fit' ? this.fitScale() : (this.zoomMode() as number);
        const limitX = Math.max(0, (size.width * scale - stage.width) / 2 + 24);
        const limitY = Math.max(0, (size.height * scale - stage.height) / 2 + 24);
        const x = size.width * scale + 48 > stage.width ? clamp(pan.x, -limitX, limitX) : 0;
        const y = size.height * scale + 48 > stage.height ? clamp(pan.y, -limitY, limitY) : 0;
        return { x, y };
    }

    /**
     * Top left corner of the image in the stage, in CSS pixels.
     */
    private imageOrigin(): Point {
        const size = this.editedSize()!;
        const stage = this.stageSize() ?? { width: 0, height: 0 };
        const scale = this.viewScale();
        const pan = this.pan();
        return { x: stage.width / 2 + pan.x - (size.width * scale) / 2, y: stage.height / 2 + pan.y - (size.height * scale) / 2 };
    }

    private stagePoint(event: { clientX: number; clientY: number }): Point {
        const rect = this.stageViewChild()!.nativeElement.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    /**
     * A point of the pointer in pixels of the edited image.
     */
    imagePoint(event: { clientX: number; clientY: number }): Point {
        const point = this.stagePoint(event);
        const origin = this.imageOrigin();
        const scale = this.viewScale();
        return { x: (point.x - origin.x) / scale, y: (point.y - origin.y) / scale };
    }

    private cancelDrag() {
        this.drag = null;
        this.draft.set(null);
    }

    /******************** Rendering ********************/

    private readonly factory = (width: number, height: number): HTMLCanvasElement => {
        const canvas = this.document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width));
        canvas.height = Math.max(1, Math.round(height));
        return canvas;
    };

    private defaultBackground(type: string) {
        return type === 'image/jpeg' || type === 'image/jpg' ? '#ffffff' : undefined;
    }

    /**
     * The edited image with its adjustments, at the preview size, cached until the operations or the adjustments change.
     */
    private previewCanvas() {
        const original = this.original();
        if (!original) return null;
        const state = this.current();
        const base = this.cache.run(original.image, original.size, state.operations, this.factory);
        const max = Math.max(256, this.previewMaxSize() || 2048);
        const longest = Math.max(base.size.width, base.size.height);
        const factor = Math.min(1, max / longest);
        const size = { width: Math.max(1, Math.round(base.size.width * factor)), height: Math.max(1, Math.round(base.size.height * factor)) };
        const preview = this.preview;
        if (preview && preview.base === base.image && preview.adjustments === state.adjustments && preview.size.width === size.width && preview.size.height === size.height) {
            return preview;
        }
        this.preview = { base: base.image, adjustments: state.adjustments, size, canvas: renderAdjusted(base.image, base.size, state.adjustments, size, this.factory) };
        return this.preview;
    }

    private drawAnnotationsOn(context: CanvasRenderingContext2D, preview: NonNullable<ImageEditor['preview']>, annotations: ImageEditorAnnotation[], scale: number) {
        if (!annotations.length) return;
        const size = this.editedSize()!;
        context.save();
        context.scale(scale, scale);
        const pixels = () => {
            preview.pixelated ??= pixelate(preview.canvas, preview.size, this.factory);
            return { image: preview.pixelated, width: size.width, height: size.height };
        };
        annotations.forEach((annotation) => drawAnnotation(context, annotation, pixels));
        context.restore();
    }

    private scheduleDraw() {
        if (!this.isBrowser || this.frame) return;
        if (typeof requestAnimationFrame === 'undefined') {
            this.draw();
            return;
        }
        this.frame = requestAnimationFrame(() => {
            this.frame = 0;
            this.draw();
        });
    }

    /**
     * Draws the stage: the image at the zoom, its annotations and the selection.
     */
    draw() {
        const canvas = this.canvasViewChild()?.nativeElement;
        const stage = this.stageSize();
        if (!canvas || !stage) return;
        const ratio = (this.isBrowser && window.devicePixelRatio) || 1;
        const width = Math.round(stage.width * ratio);
        const height = Math.round(stage.height * ratio);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) return;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, width, height);
        if (this.status() !== 'loaded') return;
        const preview = this.previewCanvas();
        const size = this.editedSize();
        if (!preview || !size) return;
        const scale = this.viewScale();
        const origin = this.imageOrigin();
        context.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * origin.x, ratio * origin.y);
        context.imageSmoothingQuality = 'high';
        context.drawImage(preview.canvas, 0, 0, size.width, size.height);
        this.drawAnnotationsOn(context, preview, this.current().annotations, 1);
        const selected = this.tool() === 'annotate' ? this.selectedAnnotation() : null;
        if (selected) this.drawSelection(context, selected, scale);
    }

    private drawSelection(context: CanvasRenderingContext2D, annotation: ImageEditorAnnotation, scale: number) {
        context.save();
        const outline = (points: Point[], closed: boolean) => {
            context.beginPath();
            points.forEach((point, index) => (index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y)));
            if (closed) context.closePath();
            context.lineWidth = 3 / scale;
            context.setLineDash([]);
            context.strokeStyle = 'rgba(0, 0, 0, 0.6)';
            context.stroke();
            context.lineWidth = 1.5 / scale;
            context.setLineDash([5 / scale, 4 / scale]);
            context.strokeStyle = '#ffffff';
            context.stroke();
        };
        if (isBoxAnnotation(annotation)) {
            const handles = annotationHandles(annotation);
            outline(
                ['nw', 'ne', 'se', 'sw'].map((name) => handles.find((item) => item.handle === name)!.point),
                true
            );
        } else if (annotation.type === 'pen') {
            const bounds = annotationBounds(annotation);
            const pad = (annotation.strokeWidth / 2 + 4 / scale) | 0;
            outline(
                [
                    { x: bounds.x - pad, y: bounds.y - pad },
                    { x: bounds.x + bounds.width + pad, y: bounds.y - pad },
                    { x: bounds.x + bounds.width + pad, y: bounds.y + bounds.height + pad },
                    { x: bounds.x - pad, y: bounds.y + bounds.height + pad }
                ],
                true
            );
        }
        context.setLineDash([]);
        const half = 5 / scale;
        annotationHandles(annotation).forEach(({ point }) => {
            context.fillStyle = '#ffffff';
            context.strokeStyle = 'rgba(0, 0, 0, 0.7)';
            context.lineWidth = 1.5 / scale;
            context.fillRect(point.x - half, point.y - half, half * 2, half * 2);
            context.strokeRect(point.x - half, point.y - half, half * 2, half * 2);
        });
        context.restore();
    }

    private buildFilterThumbs(operations: ImageEditorOperation[]) {
        const original = this.original();
        if (!original || this.status() !== 'loaded') return;
        const base = this.cache.run(original.image, original.size, operations, this.factory);
        const longest = Math.max(base.size.width, base.size.height);
        const factor = Math.min(1, 96 / longest);
        const size = { width: Math.max(1, Math.round(base.size.width * factor)), height: Math.max(1, Math.round(base.size.height * factor)) };
        const small = drawScaled(base.image, base.size, size, this.factory);
        const thumbs: Record<string, string> = {};
        for (const preset of this.filterPresetsList()) {
            try {
                thumbs[preset.name] = renderAdjusted(small, size, { ...NEUTRAL_ADJUSTMENTS, ...preset.adjustments }, size, this.factory).toDataURL('image/png');
            } catch {
                // a thumbnail is optional
            }
        }
        this.filterThumbs.set(thumbs);
    }

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(this.announceToggle ? message : message + ' ');
    }
}

@NgModule({
    imports: [ImageEditor, SharedModule],
    exports: [ImageEditor, SharedModule]
})
export class ImageEditorModule {}
