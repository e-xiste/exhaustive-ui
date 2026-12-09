import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    forwardRef,
    inject,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseEditableHolder } from '@exhaustive-ui/core/baseeditableholder';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectLabels } from '@exhaustive-ui/core/config';
import { Fluid } from '@exhaustive-ui/core/fluid';
import type {
    SignaturePadChangeEvent,
    SignaturePadData,
    SignaturePadExportOptions,
    SignaturePadLabels,
    SignaturePadMode,
    SignaturePadPassThrough,
    SignaturePadPlaceholderTemplateContext,
    SignaturePadPoint,
    SignaturePadStroke,
    SignaturePadStrokeEvent,
    SignaturePadValueFormat
} from '@exhaustive-ui/core/types/signaturepad';
import { uuid } from '@exhaustive-ui/utils';
import { SignaturePadStyle } from './style/signaturepadstyle';

export const SIGNATUREPAD_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SignaturePad),
    multi: true
};

/**
 * Default texts of SignaturePad.
 * @group Constants
 */
export const SIGNATUREPAD_DEFAULT_LABELS: SignaturePadLabels = {
    signature: 'Signature',
    pad: 'Signature pad',
    empty: 'empty',
    signed: 'signed',
    typedSigned: 'typed signature: {0}',
    instructions: 'Draw your signature with a mouse, a pen or a finger. To type it instead, choose the Type tab.',
    drawInstructions: 'Draw your signature with a mouse, a pen or a finger.',
    placeholder: 'Sign here',
    modes: 'Signature method',
    draw: 'Draw',
    type: 'Type',
    typedInput: 'Type your full name',
    toolbar: 'Signature actions',
    undo: 'Undo',
    redo: 'Redo',
    clear: 'Clear',
    signedMessage: 'Signature added',
    clearedMessage: 'Signature cleared',
    undoneMessage: 'Last stroke undone',
    redoneMessage: 'Stroke restored'
};

/**
 * Default font stack of the typed signature: handwriting fonts shipped with the common systems, then the generic cursive family.
 * @group Constants
 */
export const SIGNATUREPAD_DEFAULT_FONT = "'Segoe Script', 'Bradley Hand', 'Snell Roundhand', 'Brush Script MT', 'URW Chancery L', 'Apple Chancery', cursive";

type State = { strokes: SignaturePadStroke[]; image: string | null; ref: Size | null };
type Size = { width: number; height: number };
type Segment = { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; w0: number; w1: number };
type ActiveStroke = { pointerId: number; stroke: SignaturePadStroke; start: number; rect: DOMRect; scale: number; drawn: number };

const ICONS = {
    undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
    redo: 'm15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13',
    clear: 'M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 5v5m4-5v5'
};

const MODES: SignaturePadMode[] = ['draw', 'type'];

/** Points closer than this to the previous one, in CSS pixels, are skipped. */
const MIN_DISTANCE = 1;

/** Distance between two stamps of the pen along a segment, in CSS pixels. */
const STAMP_STEP = 0.5;

/** Size of the exported image when the pad has never been measured, outside the browser for example. */
const FALLBACK_SIZE: Size = { width: 400, height: 160 };

/** Vertical position of the baseline of a typed signature, as a fraction of the height. */
const TYPED_BASELINE = 0.68;

const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.replace(`{${index}}`, String(value)), text);

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const round = (value: number) => Math.round(value * 100) / 100;

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Width of the line at each point of a stroke: from the pressure of a pen, otherwise thinner when the pointer moves faster.
 */
export function signaturePadStrokeWidths(stroke: SignaturePadStroke, velocityFilterWeight = 0.7): number[] {
    const { points, minWidth, maxWidth } = stroke;
    const widths: number[] = [];
    let velocity = 0;
    for (let index = 0; index < points.length; index++) {
        const point = points[index];
        if (point.pressure != null) {
            widths.push(minWidth + (maxWidth - minWidth) * clamp(point.pressure, 0, 1));
            continue;
        }
        if (index === 0) {
            widths.push((minWidth + maxWidth) / 2);
            continue;
        }
        const previous = points[index - 1];
        const current = distance(point, previous) / Math.max(point.time - previous.time, 1);
        velocity = velocityFilterWeight * current + (1 - velocityFilterWeight) * velocity;
        widths.push(Math.max(maxWidth / (velocity + 1), minWidth));
    }
    return widths;
}

/**
 * Segment k of a stroke, a quadratic curve between the middles of its edges with the point in between as control point: the first one starts at
 * the first point, the last one (k = points.length - 1) ends at the last point.
 */
function segmentOf(points: SignaturePadPoint[], widths: number[], k: number): Segment {
    const last = points.length - 1;
    const mid = (i: number) => ({ x: (points[i].x + points[i + 1].x) / 2, y: (points[i].y + points[i + 1].y) / 2, w: (widths[i] + widths[i + 1]) / 2 });
    const start = k === 0 ? { x: points[0].x, y: points[0].y, w: widths[0] } : mid(k - 1);
    const end = k === last ? { x: points[last].x, y: points[last].y, w: widths[last] } : mid(k);
    const control = k === 0 || k === last ? { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 } : points[k];
    return { x0: start.x, y0: start.y, cx: control.x, cy: control.y, x1: end.x, y1: end.y, w0: start.w, w1: end.w };
}

/**
 * SignaturePad captures a handwritten signature with a mouse, a pen or a finger, with smooth lines whose width follows the speed or the pressure. The signature can also be typed. Its value is a PNG, an SVG or the strokes, in template-driven forms, reactive forms and Signal Forms.
 * @group Components
 */
@Component({
    selector: 'p-signature-pad, p-signaturepad',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        @if (hasTabs()) {
            <div [class]="cx('tabList')" role="tablist" [attr.aria-label]="labelOf('modes')" (keydown)="onTabKeydown($event)" [pBind]="ptm('tabList')">
                @for (tab of modes; track tab) {
                    <button
                        type="button"
                        role="tab"
                        [class]="cx('tab', { tab })"
                        [attr.id]="tabId(tab)"
                        [attr.aria-selected]="mode() === tab"
                        [attr.aria-controls]="panelId"
                        [attr.tabindex]="mode() === tab ? 0 : -1"
                        [attr.data-p-mode]="tab"
                        [disabled]="$disabled()"
                        (click)="setMode(tab)"
                        [pBind]="ptm('tab')"
                    >
                        {{ labelOf(tab) }}
                    </button>
                }
            </div>
        }
        <div [class]="cx('panel')" [attr.id]="panelId" [attr.role]="hasTabs() ? 'tabpanel' : undefined" [attr.aria-labelledby]="hasTabs() ? tabId(mode()) : undefined" [pBind]="ptm('panel')">
            <div
                #pad
                [class]="cx('pad')"
                role="img"
                tabindex="-1"
                [attr.aria-label]="ariaLabelledBy() ? undefined : padLabel()"
                [attr.aria-labelledby]="ariaLabelledBy() ? ariaLabelledBy() + ' ' + statusId : undefined"
                [attr.aria-describedby]="instructionsId"
                [attr.aria-invalid]="$invalid() || undefined"
                [attr.aria-disabled]="$disabled() || undefined"
                [style.background-color]="backgroundColor()"
                (pointerdown)="onPointerDown($event)"
                (pointermove)="onPointerMove($event)"
                (pointerup)="onPointerUp($event)"
                (pointercancel)="onPointerUp($event)"
                (lostpointercapture)="onPointerUp($event)"
                (blur)="pointerFocus.set(false)"
                [pBind]="ptm('pad')"
            >
                <span [class]="cx('baseline')" aria-hidden="true" [pBind]="ptm('baseline')"></span>
                @if (showPlaceholder()) {
                    <span [class]="cx('placeholder')" aria-hidden="true" [pBind]="ptm('placeholder')">
                        @if (placeholderTemplate()) {
                            <ng-container *ngTemplateOutlet="placeholderTemplate()!; context: { $implicit: mode() }" />
                        } @else {
                            {{ labelOf('placeholder') }}
                        }
                    </span>
                }
                <canvas #canvas [class]="cx('canvas')" aria-hidden="true" [pBind]="ptm('canvas')"></canvas>
            </div>
            @if (mode() === 'type' && !readonly()) {
                <div [class]="cx('typedField')" [pBind]="ptm('typedField')">
                    <label [class]="cx('typedLabel')" [attr.for]="typedInputId" [pBind]="ptm('typedLabel')">{{ labelOf('typedInput') }}</label>
                    <input
                        #typedInput
                        type="text"
                        [class]="cx('typedInput')"
                        [attr.id]="typedInputId"
                        [attr.name]="name()"
                        [value]="typed()"
                        [disabled]="$disabled()"
                        [attr.aria-required]="required() || undefined"
                        [attr.aria-invalid]="$invalid() || undefined"
                        [attr.maxlength]="typedMaxLength()"
                        [style.font-family]="typedFont()"
                        autocomplete="name"
                        spellcheck="false"
                        (input)="onTypedInput($event)"
                        (blur)="onModelTouched()"
                        [pBind]="ptm('typedInput')"
                    />
                </div>
            }
        </div>
        @if (showToolbar() && !readonly()) {
            <div [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="labelOf('toolbar')" [attr.aria-controls]="panelId" (keydown)="onToolbarKeydown($event)" [pBind]="ptm('toolbar')">
                @for (action of toolbarActions(); track action) {
                    <button
                        type="button"
                        [class]="cx('button', { action })"
                        [attr.data-p-action]="action"
                        [attr.tabindex]="action === rovingAction() ? 0 : -1"
                        [attr.aria-label]="action === 'clear' ? undefined : labelOf(action)"
                        [attr.title]="action === 'clear' ? undefined : labelOf(action)"
                        [attr.aria-keyshortcuts]="shortcutOf(action)"
                        [attr.aria-disabled]="!$disabled() && !canRun(action) ? true : undefined"
                        [disabled]="$disabled()"
                        (click)="run(action)"
                        (focus)="focusedAction.set(action)"
                        [pBind]="ptm('button')"
                    >
                        <svg
                            [class]="cx('buttonIcon', { action })"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                            focusable="false"
                            [pBind]="ptm('buttonIcon')"
                        >
                            <path [attr.d]="icons[action]" />
                        </svg>
                        @if (action === 'clear') {
                            <span [class]="cx('buttonLabel')">{{ labelOf('clear') }}</span>
                        }
                    </button>
                }
            </div>
        }
        <span [attr.id]="instructionsId" hidden>{{ instructions() }}</span>
        <span [attr.id]="statusId" hidden>{{ statusText() }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [SIGNATUREPAD_VALUE_ACCESSOR, SignaturePadStyle, { provide: PARENT_INSTANCE, useExisting: SignaturePad }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        role: 'group',
        '[attr.aria-label]': 'ariaLabelledBy() ? undefined : ariaLabel() || labelOf("signature")',
        '[attr.aria-labelledby]': 'ariaLabelledBy()',
        '(keydown)': 'onKeydown($event)'
    },
    hostDirectives: [Bind]
})
export class SignaturePad extends BaseEditableHolder<SignaturePadPassThrough> {
    componentName = 'SignaturePad';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(SignaturePadStyle);

    pcFluid: Fluid | null = inject(Fluid, { optional: true, host: true, skipSelf: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // draws again when what is shown changes
        effect(() => {
            this.mode();
            this.strokes();
            this.imageVersion();
            this.typed();
            this.typedFont();
            this.penColor();
            this.backgroundColor();
            untracked(() => this.redraw());
        });
    }

    onAfterViewInit() {
        if (!isPlatformBrowser(this.platformId)) return;
        const pad = this.padViewChild()?.nativeElement;
        if (pad && typeof ResizeObserver !== 'undefined') {
            // draws in the next frame: resizing the canvas in the callback would notify the observer again
            this.resizeObserver = new ResizeObserver(() => {
                const view = this.document.defaultView;
                if (!view?.requestAnimationFrame) {
                    this.redraw();
                    return;
                }
                view.cancelAnimationFrame(this.resizeFrame);
                this.resizeFrame = view.requestAnimationFrame(() => this.redraw());
            });
            this.resizeObserver.observe(pad);
        }
        // the pen color of the theme changes with the color scheme
        const window = this.document.defaultView;
        if (typeof MutationObserver !== 'undefined') {
            this.themeObserver = new MutationObserver(() => this.redrawIfInkChanged());
            this.themeObserver.observe(this.document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme', 'data-p-theme'] });
        }
        const media = window?.matchMedia?.('(prefers-color-scheme: dark)');
        if (media?.addEventListener) {
            const listener = () => this.redrawIfInkChanged();
            media.addEventListener('change', listener);
            this.removeMediaListener = () => media.removeEventListener('change', listener);
        }
        this.redraw();
    }

    onDestroy() {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        this.document.defaultView?.cancelAnimationFrame?.(this.resizeFrame);
        this.themeObserver?.disconnect();
        this.themeObserver = undefined;
        this.removeMediaListener?.();
        this.removeMediaListener = undefined;
        this.active = null;
    }

    /******************** Inputs ********************/

    /**
     * Format of the value: a PNG data URL, an SVG document, or the strokes as a SignaturePadData object that can be given back to restore the signature.
     * @defaultValue 'png'
     * @group Props
     */
    readonly valueFormat = input<SignaturePadValueFormat>('png');
    /**
     * Color of the new strokes and of the typed signature. Defaults to the pen color of the theme, light in the dark color scheme, while the images and the SVG get the export pen color of the theme, dark.
     * @group Props
     */
    readonly penColor = input<string | undefined>();
    /**
     * Width of the line when the pointer moves fast or a pen presses lightly, in CSS pixels.
     * @defaultValue 1
     * @group Props
     */
    readonly minWidth = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Width of the line when the pointer moves slowly or a pen presses hard, in CSS pixels.
     * @defaultValue 4
     * @group Props
     */
    readonly maxWidth = input<number, unknown>(4, { transform: numberAttribute });
    /**
     * Weight of the latest speed in the smoothed speed of the pointer, from 0 to 1. Lower values change the width of the line more slowly.
     * @defaultValue 0.7
     * @group Props
     */
    readonly velocityFilterWeight = input<number, unknown>(0.7, { transform: numberAttribute });
    /**
     * Background color of the pad, also painted in the exported images and SVG. The pad has the background of the theme and the images are transparent when it is not set.
     * @group Props
     */
    readonly backgroundColor = input<string | undefined>();
    /**
     * Whether the toolbar with the undo, redo and clear buttons is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showToolbar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the signature can also be typed, in a Type tab next to the Draw tab. The typed name is drawn in a handwriting font and exported like a drawn signature.
     * @defaultValue true
     * @group Props
     */
    readonly allowTyping = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the signature is drawn or typed.
     * @defaultValue 'draw'
     * @group Props
     */
    readonly mode = model<SignaturePadMode>('draw');
    /**
     * Font family of the typed signature.
     * @group Props
     */
    readonly typedFont = input<string>(SIGNATUREPAD_DEFAULT_FONT);
    /**
     * Maximum number of characters of the typed signature.
     * @defaultValue 80
     * @group Props
     */
    readonly typedMaxLength = input<number, unknown>(80, { transform: numberAttribute });
    /**
     * When present, the signature is shown but can not be changed. The tabs and the toolbar are hidden.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Size of the component.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Specifies the input variant of the component.
     * @group Props
     */
    readonly variant = input<'filled' | 'outlined' | undefined>();
    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue undefined
     * @group Props
     */
    readonly fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<SignaturePadLabels> | undefined>();
    /**
     * Accessible name of the component, used instead of the Signature label.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the component.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a stroke starts.
     * @param {SignaturePadStrokeEvent} event - Custom stroke event.
     * @group Emits
     */
    readonly onBegin = output<SignaturePadStrokeEvent>();
    /**
     * Callback to invoke when a stroke ends.
     * @param {SignaturePadStrokeEvent} event - Custom stroke event.
     * @group Emits
     */
    readonly onEnd = output<SignaturePadStrokeEvent>();
    /**
     * Callback to invoke when the value changes: after a stroke, an undo, a redo, a clear, a change of the typed text or of the mode.
     * @param {SignaturePadChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly onChange = output<SignaturePadChangeEvent>();
    /**
     * Callback to invoke when the signature is cleared.
     * @group Emits
     */
    readonly onClear = output<void>();

    /******************** Templates ********************/

    /**
     * Custom content shown on the empty pad.
     * @param {SignaturePadPlaceholderTemplateContext} context - placeholder context.
     * @group Templates
     */
    readonly placeholderTemplate = contentChild<TemplateRef<SignaturePadPlaceholderTemplateContext>>('placeholder', { descendants: false });

    readonly padViewChild = viewChild<ElementRef<HTMLDivElement>>('pad');

    readonly canvasViewChild = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

    readonly typedInputViewChild = viewChild<ElementRef<HTMLInputElement>>('typedInput');

    /******************** State ********************/

    /**
     * Strokes of the drawn signature.
     */
    readonly strokes = signal<SignaturePadStroke[]>([]);

    /**
     * Text of the typed signature.
     */
    readonly typed = signal('');

    /**
     * Image the strokes are drawn over, given as a PNG or SVG value.
     */
    readonly image = signal<string | null>(null);

    readonly drawing = signal(false);

    /** Whether the pad got the focus from the pointer, which shows no focus ring. */
    readonly pointerFocus = signal(false);

    readonly announcement = signal('');

    readonly focusedAction = signal<'undo' | 'redo' | 'clear'>('undo');

    private readonly past = signal<State[]>([]);

    private readonly future = signal<State[]>([]);

    private readonly imageVersion = signal(0);

    readonly uid = uuid('pn_id_');

    readonly panelId = `${this.uid}_panel`;

    readonly instructionsId = `${this.uid}_instructions`;

    readonly statusId = `${this.uid}_status`;

    readonly typedInputId = `${this.uid}_typed`;

    readonly modes = MODES;

    readonly icons = ICONS;

    /** Size of the drawing the strokes refer to: the size of the pad when the first stroke was drawn. */
    private ref: Size | null = null;

    private active: ActiveStroke | null = null;

    private imageElement: HTMLImageElement | null = null;

    private lastValue: unknown = undefined;

    private lastInk = '';

    private resizeObserver: ResizeObserver | undefined;

    private resizeFrame = 0;

    private themeObserver: MutationObserver | undefined;

    private removeMediaListener: (() => void) | undefined;

    /**
     * Texts of the component: the labels input, then the `signaturePad` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<SignaturePadLabels>('signaturePad', SIGNATUREPAD_DEFAULT_LABELS, this.labels);

    readonly hasTabs = computed(() => this.allowTyping() && !this.readonly());

    readonly editable = computed(() => !this.$disabled() && !this.readonly());

    /**
     * Whether there is no signature in the current mode, a signal.
     */
    readonly isEmpty = computed(() => (this.mode() === 'type' ? !this.typed().trim() : !this.strokes().length && !this.image()));

    readonly canUndo = computed(() => this.mode() === 'draw' && this.past().length > 0);

    readonly canRedo = computed(() => this.mode() === 'draw' && this.future().length > 0);

    readonly toolbarActions = computed<('undo' | 'redo' | 'clear')[]>(() => (this.mode() === 'draw' ? ['undo', 'redo', 'clear'] : ['clear']));

    /** Whether there is anything to clear, in either mode. */
    readonly hasContent = computed(() => this.strokes().length > 0 || !!this.image() || !!this.typed());

    /** The toolbar button in the tab sequence. */
    readonly rovingAction = computed(() => {
        const actions = this.toolbarActions();
        return actions.includes(this.focusedAction()) ? this.focusedAction() : actions[0];
    });

    readonly showPlaceholder = computed(() => this.isEmpty() && this.mode() === 'draw' && !this.drawing());

    readonly statusText = computed(() => {
        if (this.isEmpty()) return this.labelOf('empty');
        return this.mode() === 'type' ? format(this.labelOf('typedSigned'), this.typed().trim()) : this.labelOf('signed');
    });

    readonly padLabel = computed(() => `${this.ariaLabel() || this.labelOf('pad')}, ${this.statusText()}`);

    readonly instructions = computed(() => (this.hasTabs() ? this.labelOf('instructions') : this.labelOf('drawInstructions')));

    readonly $variant = computed(() => this.variant() || this.config.inputVariant());

    get hasFluid() {
        return this.fluid() ?? !!this.pcFluid;
    }

    readonly dataP = computed(() =>
        this.cn({
            [this.mode()]: true,
            empty: this.isEmpty(),
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            readonly: this.readonly(),
            filled: this.$variant() === 'filled',
            fluid: this.hasFluid,
            [this.size() as string]: !!this.size()
        })
    );

    /******************** Public methods ********************/

    /**
     * Clears the signature, drawn and typed. Undo brings the drawn signature back.
     * @group Method
     */
    clear() {
        if (!this.hasContent()) {
            return;
        }
        if (this.strokes().length || this.image()) {
            this.commit({ strokes: [], image: null, ref: null });
        }
        this.typed.set('');
        this.announce(this.labelOf('clearedMessage'));
        this.onClear.emit();
        this.emitValue();
    }

    /**
     * Removes the last stroke, or brings back what clear removed.
     * @group Method
     */
    undo() {
        const past = this.past();
        if (!past.length || this.active) return;
        this.future.update((future) => [...future, this.state()]);
        this.past.set(past.slice(0, -1));
        this.restore(past[past.length - 1]);
        this.announce(this.labelOf('undoneMessage'));
        this.emitValue();
    }

    /**
     * Draws again the last stroke removed by undo.
     * @group Method
     */
    redo() {
        const future = this.future();
        if (!future.length || this.active) return;
        this.past.update((past) => [...past, this.state()]);
        this.future.set(future.slice(0, -1));
        this.restore(future[future.length - 1]);
        this.announce(this.labelOf('redoneMessage'));
        this.emitValue();
    }

    /**
     * The signature as an image data URL, at the size of the pad when it was drawn, or null without a signature or outside the browser.
     * @param {string} type - Image type, 'image/png' by default.
     * @param {SignaturePadExportOptions} options - Scale, quality and background.
     * @group Method
     */
    toDataURL(type = 'image/png', options: SignaturePadExportOptions = {}): string | null {
        const canvas = this.renderImage(type, options);
        return canvas ? canvas.toDataURL(type, options.quality) : null;
    }

    /**
     * The signature as an image Blob, to upload or download, or null without a signature or outside the browser.
     * @param {string} type - Image type, 'image/png' by default.
     * @param {SignaturePadExportOptions} options - Scale, quality and background.
     * @group Method
     */
    toBlob(type = 'image/png', options: SignaturePadExportOptions = {}): Promise<Blob | null> {
        const canvas = this.renderImage(type, options);
        return canvas ? new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), type, options.quality)) : Promise.resolve(null);
    }

    /**
     * The signature as an SVG document, or null without a signature. Each piece of a stroke is a path with its own width.
     * @param {Pick<SignaturePadExportOptions, 'background'>} options - Background.
     * @group Method
     */
    toSVG(options: Pick<SignaturePadExportOptions, 'background'> = {}): string | null {
        if (this.isEmpty()) return null;
        const { width, height } = this.exportSize();
        const ink = this.exportInk();
        const background = options.background ?? this.backgroundColor();
        const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${round(width)}" height="${round(height)}" viewBox="0 0 ${round(width)} ${round(height)}">`];
        if (background) {
            parts.push(`<rect width="100%" height="100%" fill="${escapeXml(background)}"/>`);
        }
        if (this.mode() === 'type') {
            const fontSize = this.typedFontSize(this.typed().trim(), width, height);
            parts.push(
                `<text x="${round(width / 2)}" y="${round(height * TYPED_BASELINE)}" text-anchor="middle" font-family="${escapeXml(this.typedFont())}" font-size="${round(fontSize)}" fill="${escapeXml(this.penColor() || ink)}">${escapeXml(this.typed().trim())}</text>`
            );
        } else {
            const image = this.image();
            if (image) {
                parts.push(`<image href="${escapeXml(image)}" x="0" y="0" width="${round(width)}" height="${round(height)}" preserveAspectRatio="xMidYMid meet"/>`);
            }
            for (const stroke of this.strokes()) {
                parts.push(this.strokeToSvg(stroke, ink));
            }
        }
        parts.push('</svg>');
        return parts.join('');
    }

    /**
     * The signature as data that fromPoints() or the 'points' value format restore, or null without a signature.
     * @group Method
     */
    toPoints(): SignaturePadData | null {
        if (this.isEmpty()) return null;
        const { width, height } = this.exportSize();
        if (this.mode() === 'type') {
            const color = this.penColor();
            return { width: round(width), height: round(height), strokes: [], typed: this.typed().trim(), font: this.typedFont(), ...(color ? { color } : {}) };
        }
        const image = this.image();
        return {
            width: round(width),
            height: round(height),
            strokes: this.strokes().map((stroke) => ({ ...stroke, points: stroke.points.map((point) => ({ ...point })) })),
            ...(image ? { image } : {})
        };
    }

    /**
     * Draws a signature saved with toPoints() or the 'points' value format, and updates the value. Undo brings back the drawing it replaced.
     * @param {SignaturePadData | string} data - The data, or its JSON.
     * @group Method
     */
    fromPoints(data: SignaturePadData | string | null) {
        const before = this.state();
        this.load(data);
        if (before.strokes.length || before.image || this.strokes().length || this.image()) {
            this.past.update((past) => [...past, before]);
            this.future.set([]);
        }
        this.emitValue();
    }

    /**
     * Moves the focus to the first tab, or to the pad.
     * @group Method
     */
    focus() {
        const host = this.el.nativeElement as HTMLElement;
        const target = host.querySelector<HTMLElement>('[role="tab"][tabindex="0"]') ?? this.padViewChild()?.nativeElement;
        target?.focus();
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof SignaturePadLabels): string {
        return this.mergedLabels()[key];
    }

    tabId(mode: SignaturePadMode): string {
        return `${this.uid}_tab_${mode}`;
    }

    shortcutOf(action: 'undo' | 'redo' | 'clear'): string | undefined {
        return action === 'undo' ? 'Control+Z' : action === 'redo' ? 'Control+Y Control+Shift+Z' : undefined;
    }

    canRun(action: 'undo' | 'redo' | 'clear'): boolean {
        return action === 'undo' ? this.canUndo() : action === 'redo' ? this.canRedo() : this.hasContent();
    }

    run(action: 'undo' | 'redo' | 'clear') {
        if (!this.editable() || !this.canRun(action)) return;
        this[action]();
        this.onModelTouched();
    }

    /**
     * Switches between the drawn and the typed signature.
     * @param {SignaturePadMode} mode - The mode.
     * @group Method
     */
    setMode(mode: SignaturePadMode) {
        if (!this.editable() || mode === this.mode() || (mode === 'type' && !this.allowTyping())) return;
        this.mode.set(mode);
        this.emitValue();
    }

    /******************** Events ********************/

    onTabKeydown(event: KeyboardEvent) {
        const current = MODES.indexOf(this.mode());
        const rtl = this.isRtl();
        let next: number;
        switch (event.key) {
            case 'ArrowRight':
                next = rtl ? current - 1 : current + 1;
                break;
            case 'ArrowLeft':
                next = rtl ? current + 1 : current - 1;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = MODES.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        const mode = MODES[(next + MODES.length) % MODES.length];
        this.setMode(mode);
        this.cd.detectChanges();
        (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(`#${this.tabId(mode)}`)?.focus();
    }

    onToolbarKeydown(event: KeyboardEvent) {
        const buttons = Array.from((event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button'));
        const current = buttons.indexOf(event.target as HTMLButtonElement);
        if (current < 0) return;
        const rtl = this.isRtl();
        let next: number;
        switch (event.key) {
            case 'ArrowRight':
                next = rtl ? current - 1 : current + 1;
                break;
            case 'ArrowLeft':
                next = rtl ? current + 1 : current - 1;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = buttons.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        const button = buttons[(next + buttons.length) % buttons.length];
        this.focusedAction.set(button.getAttribute('data-p-action') as 'undo' | 'redo' | 'clear');
        button.focus();
    }

    onKeydown(event: KeyboardEvent) {
        if (event.target === this.typedInputViewChild()?.nativeElement || !(event.ctrlKey || event.metaKey) || event.altKey || !this.editable() || this.mode() !== 'draw') {
            return;
        }
        const key = event.key.toLowerCase();
        if (key === 'z' && !event.shiftKey) {
            event.preventDefault();
            this.undo();
        } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
            event.preventDefault();
            this.redo();
        }
    }

    onTypedInput(event: Event) {
        this.typed.set((event.target as HTMLInputElement).value);
        this.emitValue();
    }

    onPointerDown(event: PointerEvent) {
        if (!this.editable() || this.mode() !== 'draw' || this.active || (event.pointerType === 'mouse' && event.button !== 0)) {
            return;
        }
        const canvas = this.canvasViewChild()?.nativeElement;
        const pad = this.padViewChild()?.nativeElement;
        if (!canvas || !pad) return;
        event.preventDefault();
        this.pointerFocus.set(true);
        pad.focus({ preventScroll: true });
        try {
            pad.setPointerCapture?.(event.pointerId);
        } catch {
            // an untrusted event has no active pointer to capture
        }
        this.redrawIfInkChanged();
        const rect = canvas.getBoundingClientRect();
        const size = this.padSize() ?? this.sizeOf(rect);
        if (!this.ref) {
            this.ref = size;
        }
        const color = this.penColor();
        const stroke: SignaturePadStroke = { points: [], minWidth: this.minWidth(), maxWidth: this.maxWidth(), pointerType: event.pointerType || 'mouse', ...(color ? { color } : {}) };
        this.active = { pointerId: event.pointerId, stroke, start: event.timeStamp, rect, scale: this.fitScale(size), drawn: 0 };
        this.drawing.set(true);
        this.addPoint(event);
        this.onBegin.emit({ originalEvent: event, stroke });
    }

    onPointerMove(event: PointerEvent) {
        if (!this.active || event.pointerId !== this.active.pointerId) return;
        const coalesced = event.getCoalescedEvents?.();
        for (const point of coalesced && coalesced.length ? coalesced : [event]) {
            this.addPoint(point);
        }
        this.drawActive(false);
    }

    onPointerUp(event: PointerEvent) {
        const active = this.active;
        if (!active || event.pointerId !== active.pointerId) return;
        if (event.type === 'pointerup') {
            this.addPoint(event);
        }
        this.drawActive(true);
        this.active = null;
        this.drawing.set(false);
        const wasEmpty = this.isEmpty();
        this.commit({ strokes: [...this.strokes(), active.stroke], image: this.image(), ref: this.ref });
        if (wasEmpty) {
            this.announce(this.labelOf('signedMessage'));
        }
        this.onEnd.emit({ originalEvent: event, stroke: active.stroke });
        this.emitValue();
        this.onModelTouched();
    }

    /******************** Forms ********************/

    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        if (value !== this.lastValue || value == null) {
            this.load(value ?? null);
            this.past.set([]);
            this.future.set([]);
        }
        this.lastValue = value;
        setModelValue(value ?? null);
    }

    /******************** Internals ********************/

    private load(value: SignaturePadData | string | null) {
        this.active = null;
        this.drawing.set(false);
        let data: SignaturePadData | null = null;
        let image: string | null = null;
        if (typeof value === 'string') {
            const text = value.trim();
            if (text.startsWith('{')) {
                try {
                    data = JSON.parse(text);
                } catch {
                    data = null;
                }
            } else if (text.startsWith('data:image/')) {
                image = text;
            } else if (text.startsWith('<')) {
                image = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
            }
        } else if (value && typeof value === 'object') {
            data = value;
        }
        this.typed.set('');
        if (data) {
            const strokes = Array.isArray(data.strokes) ? data.strokes.filter((stroke) => Array.isArray(stroke?.points) && stroke.points.length) : [];
            this.ref = data.width > 0 && data.height > 0 ? { width: data.width, height: data.height } : null;
            this.strokes.set(strokes);
            this.setImage(data.image ?? null);
            if (data.typed && !strokes.length && !data.image) {
                this.typed.set(data.typed);
                if (this.allowTyping()) {
                    this.mode.set('type');
                }
            } else if (strokes.length || data.image) {
                this.mode.set('draw');
            }
        } else {
            this.ref = null;
            this.strokes.set([]);
            this.setImage(image);
            if (image) {
                this.mode.set('draw');
            }
        }
    }

    private setImage(image: string | null) {
        this.image.set(image);
        this.imageElement = null;
        if (image && isPlatformBrowser(this.platformId) && typeof Image !== 'undefined') {
            const element = new Image();
            element.onload = () => {
                if (this.image() === image) {
                    this.imageElement = element;
                    this.imageVersion.update((version) => version + 1);
                }
            };
            element.src = image;
        }
    }

    private state(): State {
        return { strokes: this.strokes(), image: this.image(), ref: this.ref };
    }

    private commit(next: State) {
        this.past.update((past) => [...past, this.state()]);
        this.future.set([]);
        this.restore(next);
    }

    private restore(state: State) {
        this.ref = state.ref;
        if (state.image !== this.image()) {
            this.setImage(state.image);
        }
        this.strokes.set(state.strokes);
    }

    private emitValue() {
        const value = this.computeValue();
        this.lastValue = value;
        this.writeModelValue(value);
        this.onModelChange(value);
        this.onChange.emit({ value, empty: this.isEmpty() });
    }

    private computeValue(): string | SignaturePadData | null {
        if (this.isEmpty()) return null;
        switch (this.valueFormat()) {
            case 'svg':
                return this.toSVG();
            case 'points':
                return this.toPoints();
            default:
                return this.toDataURL();
        }
    }

    private announce(message: string) {
        // the same message twice in a row still changes the live region, so that it is read again
        this.announcement.set(this.announcement() === message ? `${message}\u00a0` : message);
    }

    private addPoint(event: PointerEvent) {
        const active = this.active;
        if (!active) return;
        const { rect, scale, stroke } = active;
        const point: SignaturePadPoint = {
            x: round((event.clientX - rect.left) / scale),
            y: round((event.clientY - rect.top) / scale),
            time: Math.max(0, Math.round(event.timeStamp - active.start))
        };
        if (event.pointerType === 'pen' && event.pressure > 0) {
            point.pressure = round(event.pressure);
        }
        const last = stroke.points[stroke.points.length - 1];
        if (last && distance(last, point) < MIN_DISTANCE) {
            return;
        }
        stroke.points.push(point);
    }

    /**
     * Draws the pieces of the stroke in progress that no later point can change, and the end of the stroke when it is over.
     */
    private drawActive(final: boolean) {
        const active = this.active;
        const context = this.context();
        if (!active || !context) return;
        const { points } = active.stroke;
        if (!points.length) return;
        const dpr = this.pixelRatio();
        context.setTransform(dpr * active.scale, 0, 0, dpr * active.scale, 0, 0);
        context.fillStyle = active.stroke.color ?? this.screenInk();
        const widths = signaturePadStrokeWidths(active.stroke, this.velocityFilterWeight());
        if (points.length === 1) {
            if (final) this.drawDot(context, points[0], active.stroke);
            return;
        }
        const last = final ? points.length - 1 : points.length - 2;
        for (let k = active.drawn; k <= last; k++) {
            this.stamp(context, segmentOf(points, widths, k));
        }
        active.drawn = last + 1;
    }

    private context(): CanvasRenderingContext2D | null {
        if (!isPlatformBrowser(this.platformId)) return null;
        return this.canvasViewChild()?.nativeElement.getContext('2d') ?? null;
    }

    private pixelRatio(): number {
        return Math.max(1, this.document.defaultView?.devicePixelRatio || 1);
    }

    private sizeOf(rect: { width: number; height: number }): Size {
        return rect.width > 0 && rect.height > 0 ? { width: rect.width, height: rect.height } : { ...FALLBACK_SIZE };
    }

    /**
     * Scale of the drawing on a pad of the given size: 1, or less when the pad became smaller than the drawing.
     */
    private fitScale(size: Size): number {
        const ref = this.ref;
        if (!ref) return 1;
        return Math.min(1, size.width / ref.width, size.height / ref.height);
    }

    /**
     * Size of the drawing area: the inside of the pad, which the canvas covers.
     */
    private padSize(): Size | null {
        const pad = this.padViewChild()?.nativeElement;
        if (!pad || !isPlatformBrowser(this.platformId)) return null;
        return pad.clientWidth > 0 && pad.clientHeight > 0 ? { width: pad.clientWidth, height: pad.clientHeight } : null;
    }

    private exportSize(): Size {
        if (this.mode() === 'draw' && this.ref) {
            return this.ref;
        }
        return this.padSize() ?? { ...FALLBACK_SIZE };
    }

    private screenInk(): string {
        const canvas = this.canvasViewChild()?.nativeElement;
        const view = this.document.defaultView;
        return (canvas && view?.getComputedStyle(canvas).color) || '#000000';
    }

    private exportInk(): string {
        const view = this.document.defaultView;
        const token = isPlatformBrowser(this.platformId) && view ? view.getComputedStyle(this.el.nativeElement).getPropertyValue('--p-signaturepad-export-pen-color').trim() : '';
        return token || '#000000';
    }

    private redrawIfInkChanged() {
        if (this.screenInk() !== this.lastInk) {
            this.redraw();
        }
    }

    /**
     * Draws the pad again, at the pixel ratio of the screen. The component does it by itself when its size, its content or the color scheme change.
     * @group Method
     */
    redraw() {
        const canvas = this.canvasViewChild()?.nativeElement;
        const size = this.padSize();
        const context = this.context();
        if (!canvas || !context) return;
        if (!size) {
            canvas.width = 0;
            canvas.height = 0;
            return;
        }
        const dpr = this.pixelRatio();
        const width = Math.round(size.width * dpr);
        const height = Math.round(size.height * dpr);
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, width, height);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.lastInk = this.screenInk();
        this.paint(context, size, this.lastInk, true);
        if (this.active) {
            this.active.scale = this.fitScale(size);
            this.active.rect = canvas.getBoundingClientRect();
            this.active.drawn = 0;
            this.drawActive(false);
        }
    }

    private renderImage(type: string, options: SignaturePadExportOptions): HTMLCanvasElement | null {
        if (!isPlatformBrowser(this.platformId) || this.isEmpty()) return null;
        const size = this.exportSize();
        const scale = options.scale && options.scale > 0 ? options.scale : this.pixelRatio();
        const canvas = this.document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(size.width * scale));
        canvas.height = Math.max(1, Math.round(size.height * scale));
        const context = canvas.getContext('2d');
        if (!context) return null;
        const background = options.background ?? this.backgroundColor() ?? (type === 'image/jpeg' ? '#ffffff' : undefined);
        if (background) {
            context.fillStyle = background;
            context.fillRect(0, 0, canvas.width, canvas.height);
        }
        context.setTransform(scale, 0, 0, scale, 0, 0);
        this.paint(context, size, this.exportInk(), false);
        return canvas;
    }

    /**
     * Draws the signature in a context already scaled to CSS pixels, over a box of the given size.
     */
    private paint(context: CanvasRenderingContext2D, size: Size, ink: string, screen: boolean) {
        if (this.mode() === 'type') {
            const text = this.typed().trim();
            if (!text) return;
            context.save();
            context.fillStyle = this.penColor() || ink;
            context.textAlign = 'center';
            context.textBaseline = 'alphabetic';
            context.font = `${this.typedFontSize(text, size.width, size.height, context)}px ${this.typedFont()}`;
            context.fillText(text, size.width / 2, size.height * TYPED_BASELINE);
            context.restore();
            return;
        }
        const ref = this.ref ?? size;
        const scale = screen ? this.fitScale(size) : 1;
        context.save();
        context.scale(scale, scale);
        const image = this.imageElement;
        if (image && this.image()) {
            const ratio = Math.min(ref.width / (image.naturalWidth || ref.width), ref.height / (image.naturalHeight || ref.height));
            const width = (image.naturalWidth || ref.width) * ratio;
            const height = (image.naturalHeight || ref.height) * ratio;
            context.drawImage(image, (ref.width - width) / 2, (ref.height - height) / 2, width, height);
        }
        const weight = this.velocityFilterWeight();
        for (const stroke of this.strokes()) {
            context.fillStyle = stroke.color ?? ink;
            const { points } = stroke;
            if (points.length === 1) {
                this.drawDot(context, points[0], stroke);
                continue;
            }
            const widths = signaturePadStrokeWidths(stroke, weight);
            for (let k = 0; k < points.length; k++) {
                this.stamp(context, segmentOf(points, widths, k));
            }
        }
        context.restore();
    }

    private drawDot(context: CanvasRenderingContext2D, point: SignaturePadPoint, stroke: SignaturePadStroke) {
        const radius = (point.pressure != null ? stroke.minWidth + (stroke.maxWidth - stroke.minWidth) * point.pressure : stroke.maxWidth) / 2;
        context.beginPath();
        context.arc(point.x, point.y, radius, 0, Math.PI * 2);
        context.fill();
    }

    /**
     * Fills a segment with discs whose width goes from the width at its start to the width at its end.
     */
    private stamp(context: CanvasRenderingContext2D, segment: Segment) {
        const { x0, y0, cx, cy, x1, y1, w0, w1 } = segment;
        const length = (Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x1 - x0, y1 - y0)) / 2;
        const steps = Math.max(1, Math.ceil(length / STAMP_STEP));
        context.beginPath();
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const u = 1 - t;
            const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
            const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
            const radius = (w0 + (w1 - w0) * t) / 2;
            context.moveTo(x + radius, y);
            context.arc(x, y, radius, 0, Math.PI * 2);
        }
        context.fill();
    }

    private strokeToSvg(stroke: SignaturePadStroke, ink: string): string {
        const color = escapeXml(stroke.color ?? ink);
        const { points } = stroke;
        if (points.length === 1) {
            const point = points[0];
            const radius = (point.pressure != null ? stroke.minWidth + (stroke.maxWidth - stroke.minWidth) * point.pressure : stroke.maxWidth) / 2;
            return `<circle cx="${point.x}" cy="${point.y}" r="${round(radius)}" fill="${color}"/>`;
        }
        const widths = signaturePadStrokeWidths(stroke, this.velocityFilterWeight());
        const paths: string[] = [];
        for (let k = 0; k < points.length; k++) {
            const s = segmentOf(points, widths, k);
            paths.push(`<path d="M${round(s.x0)} ${round(s.y0)}Q${round(s.cx)} ${round(s.cy)} ${round(s.x1)} ${round(s.y1)}" stroke-width="${round((s.w0 + s.w1) / 2)}"/>`);
        }
        return `<g fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">${paths.join('')}</g>`;
    }

    /**
     * Font size of a typed signature that fits the width of the box.
     */
    private typedFontSize(text: string, width: number, height: number, context?: CanvasRenderingContext2D | null): number {
        let size = height * 0.42;
        const measurer = context ?? this.measureContext();
        if (measurer && text) {
            measurer.save();
            measurer.font = `${size}px ${this.typedFont()}`;
            const measured = measurer.measureText(text).width;
            measurer.restore();
            const available = width * 0.88;
            if (measured > available) {
                size *= available / measured;
            }
        }
        return Math.max(8, size);
    }

    private measureContext(): CanvasRenderingContext2D | null {
        if (!isPlatformBrowser(this.platformId)) return null;
        return this.document.createElement('canvas').getContext('2d');
    }

    private isRtl(): boolean {
        const view = this.document.defaultView;
        return !!view && view.getComputedStyle(this.el.nativeElement).direction === 'rtl';
    }
}

@NgModule({
    imports: [SignaturePad, SharedModule],
    exports: [SignaturePad, SharedModule]
})
export class SignaturePadModule {}
