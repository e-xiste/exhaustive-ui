import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, DestroyRef, ElementRef, inject, input, NgModule, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type { GaugeCenterTemplateContext, GaugeLabels, GaugeOrientation, GaugePassThrough, GaugeRange, GaugeResolvedRange, GaugeRole, GaugeScale, GaugeType } from '@exhaustive-ui/core/types/gauge';
import { uuid } from '@exhaustive-ui/utils';
import { activeRange, arcExtremeAngles, arcPath, clamp, fractionOf, GaugePoint, polar, resolveRanges, round, scaleTicks } from './gauge.utils';
import { GaugeStyle } from './style/gaugestyle';

/**
 * Default texts of Gauge.
 * @group Constants
 */
export const GAUGE_DEFAULT_LABELS: GaugeLabels = {
    gauge: 'Gauge',
    noValue: 'No value'
};

/** Colors used when the component is unstyled or the theme has no gauge tokens: the CSS of the theme replaces them. */
const FALLBACK_COLORS = {
    track: '#e2e8f0',
    tick: '#64748b',
    success: '#16a34a',
    info: '#0284c7',
    warn: '#f59e0b',
    danger: '#dc2626',
    secondary: '#64748b'
};

/** Font sizes of the layout, in user units: the theme sets the same ones, the bounding box of the SVG is computed with them. */
const FONT = {
    arcValue: 40,
    radialValue: 20,
    linearValue: 16,
    rangeLabel: 14,
    smallRangeLabel: 12,
    tickLabel: 11
};

const ARC_RADIUS = 90;
const RADIAL_RADIUS = 96;
const LINEAR_WIDTH = 300;
const LINEAR_PADDING = 12;
const VERTICAL_WIDTH = 110;
const VERTICAL_LENGTH = 240;
const PADDING = 2;
const PATH_LENGTH = 1000;

interface Box {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}

interface GaugeLine {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    value: number;
}

interface GaugeTickLabel extends GaugePoint {
    text: string;
    value: number;
    anchor: 'start' | 'middle' | 'end';
}

interface GaugeRangeShape {
    range: GaugeResolvedRange;
    d?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
}

interface GaugeTextPosition extends GaugePoint {
    anchor: 'start' | 'middle' | 'end';
    baseline: 'auto' | 'central';
    fontSize: number;
}

/** Everything the template draws, in user units of a viewBox that starts at 0 0. */
interface GaugeModel {
    width: number;
    height: number;
    /** Center of an arc or radial gauge. */
    cx: number;
    cy: number;
    track?: { d?: string; strokeWidth?: number; x?: number; y?: number; width?: number; height?: number; rx?: number };
    value?: { d: string; strokeWidth: number; dash: string; visible: boolean; linecap: 'round' | 'butt' };
    ranges: GaugeRangeShape[];
    rangeWidth: number;
    majorTicks: GaugeLine[];
    minorTicks: GaugeLine[];
    tickLabels: GaugeTickLabel[];
    needle?: { d: string; capRadius: number; transform: string; origin: string };
    pointer?: { d: string; transform: string };
    valueText?: GaugeTextPosition;
    rangeLabel?: GaugeTextPosition;
    /** Whether the center template sits above the center, as in a half circle, rather than on it. */
    centerAbove: boolean;
}

function emptyBox(): Box {
    return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
}

function grow(box: Box, x: number, y: number, radius = 0) {
    box.minX = Math.min(box.minX, x - radius);
    box.maxX = Math.max(box.maxX, x + radius);
    box.minY = Math.min(box.minY, y - radius);
    box.maxY = Math.max(box.maxY, y + radius);
}

/** Grows the box by a line of text, its width estimated from the number of characters. */
function growText(box: Box, position: GaugePoint, fontSize: number, text: string | null, anchor: 'start' | 'middle' | 'end', baseline: 'auto' | 'central') {
    const width = text == null ? 0 : text.length * fontSize * 0.6;
    const left = anchor === 'start' ? position.x : anchor === 'end' ? position.x - width : position.x - width / 2;
    const top = baseline === 'central' ? position.y - fontSize * 0.6 : position.y - fontSize * 0.8;

    grow(box, left, top);
    grow(box, left + width, top + fontSize * (baseline === 'central' ? 1.2 : 1));
}

function numberOrNull(value: unknown): number | null {
    if (value == null || value === '') return null;
    const number = typeof value === 'number' ? value : Number(value);

    return Number.isFinite(number) ? number : null;
}

function optionalNumber(value: unknown): number | undefined {
    return numberOrNull(value) ?? undefined;
}

/**
 * Gauge displays a value on a scale, as an arc, a dial with a needle or a linear bar, with colored ranges, ticks and labels. It is a read-only meter drawn in SVG.
 * @group Components
 */
@Component({
    selector: 'p-gauge',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        @if (label()) {
            <span [id]="labelId" [class]="cx('label')" [pBind]="ptm('label')">{{ label() }}</span>
        }
        <div #body [class]="cx('body')" [pBind]="ptm('body')">
            @let m = model();
            <svg
                xmlns="http://www.w3.org/2000/svg"
                [class]="cx('svg')"
                [attr.viewBox]="'0 0 ' + m.width + ' ' + m.height"
                [attr.width]="$unstyled() ? m.width : null"
                [attr.height]="$unstyled() ? m.height : null"
                aria-hidden="true"
                focusable="false"
                overflow="visible"
                [pBind]="ptm('svg')"
            >
                @if (m.track; as track) {
                    @if (track.d) {
                        <path [class]="cx('track')" [attr.d]="track.d" fill="none" [attr.stroke]="fallback.track" [attr.stroke-width]="track.strokeWidth" [attr.stroke-linecap]="type() === 'arc' ? 'round' : 'butt'" [pBind]="ptm('track')" />
                    } @else {
                        <defs>
                            <clipPath [attr.id]="clipId">
                                <rect [attr.x]="track.x" [attr.y]="track.y" [attr.width]="track.width" [attr.height]="track.height" [attr.rx]="track.rx" />
                            </clipPath>
                        </defs>
                        <rect [class]="cx('track')" [attr.x]="track.x" [attr.y]="track.y" [attr.width]="track.width" [attr.height]="track.height" [attr.rx]="track.rx" [attr.fill]="fallback.track" [pBind]="ptm('track')" />
                    }
                }
                @if (m.ranges.length) {
                    <g [class]="cx('ranges')" [pBind]="ptm('ranges')">
                        @for (shape of m.ranges; track shape.range.index) {
                            @if (shape.d) {
                                <path
                                    [class]="cx('range', { range: shape.range })"
                                    [attr.d]="shape.d"
                                    fill="none"
                                    [attr.stroke]="fallback[shape.range.severity]"
                                    [style.stroke]="shape.range.color || null"
                                    [attr.stroke-width]="m.rangeWidth"
                                    [attr.data-p-severity]="shape.range.severity"
                                    [pBind]="ptm('range', { context: { range: shape.range } })"
                                />
                            } @else {
                                <rect
                                    [class]="cx('range', { range: shape.range })"
                                    [attr.x]="shape.x"
                                    [attr.y]="shape.y"
                                    [attr.width]="shape.width"
                                    [attr.height]="shape.height"
                                    [attr.fill]="fallback[shape.range.severity]"
                                    [style.fill]="shape.range.color || null"
                                    [attr.data-p-severity]="shape.range.severity"
                                    [pBind]="ptm('range', { context: { range: shape.range } })"
                                />
                            }
                        }
                    </g>
                }
                @if (m.value; as value) {
                    <path
                        [class]="cx('value', { severity: valueSeverity() })"
                        [attr.d]="value.d"
                        fill="none"
                        stroke="currentColor"
                        [style.stroke]="valueColor()"
                        [attr.stroke-width]="value.strokeWidth"
                        [attr.stroke-linecap]="value.linecap"
                        [attr.pathLength]="pathLength"
                        [style.stroke-dasharray]="value.dash"
                        [attr.visibility]="value.visible ? null : 'hidden'"
                        [attr.clip-path]="type() === 'linear' ? 'url(#' + clipId + ')' : null"
                        [pBind]="ptm('value')"
                    />
                }
                @if (m.majorTicks.length || m.tickLabels.length) {
                    <g [class]="cx('ticks')" [attr.stroke]="fallback.tick" [attr.fill]="fallback.tick" [pBind]="ptm('ticks')">
                        @for (tick of m.minorTicks; track tick.value) {
                            <line [class]="cx('minorTick')" [attr.x1]="tick.x1" [attr.y1]="tick.y1" [attr.x2]="tick.x2" [attr.y2]="tick.y2" stroke-width="1" [pBind]="ptm('minorTick')" />
                        }
                        @for (tick of m.majorTicks; track tick.value) {
                            <line [class]="cx('majorTick')" [attr.x1]="tick.x1" [attr.y1]="tick.y1" [attr.x2]="tick.x2" [attr.y2]="tick.y2" stroke-width="2" [pBind]="ptm('majorTick')" />
                        }
                        @for (tick of m.tickLabels; track tick.value) {
                            <text [class]="cx('tickLabel')" [attr.x]="tick.x" [attr.y]="tick.y" [attr.text-anchor]="tick.anchor" dominant-baseline="central" stroke="none" [attr.font-size]="font.tickLabel" [pBind]="ptm('tickLabel')">
                                {{ tick.text }}
                            </text>
                        }
                    </g>
                }
                @if (m.needle; as needle) {
                    <g [class]="cx('needle')" fill="currentColor" [style.transform]="needle.transform" [style.transform-origin]="needle.origin" [pBind]="ptm('needle')">
                        <path [attr.d]="needle.d" />
                        <circle [class]="cx('needleCap')" [attr.cx]="m.cx" [attr.cy]="m.cy" [attr.r]="needle.capRadius" [pBind]="ptm('needleCap')" />
                    </g>
                }
                @if (m.pointer; as pointer) {
                    <g [class]="cx('pointer')" fill="currentColor" [style.transform]="pointer.transform" [pBind]="ptm('pointer')">
                        <path [attr.d]="pointer.d" />
                    </g>
                }
                @if (m.valueText; as position) {
                    <text
                        [class]="cx('valueText')"
                        [attr.x]="position.x"
                        [attr.y]="position.y"
                        [attr.text-anchor]="position.anchor"
                        [attr.dominant-baseline]="position.baseline"
                        fill="currentColor"
                        [attr.font-size]="position.fontSize"
                        [pBind]="ptm('valueText')"
                    >
                        {{ formattedValue() }}
                    </text>
                }
                @if (m.rangeLabel; as position) {
                    <text
                        [class]="cx('rangeLabel')"
                        [attr.x]="position.x"
                        [attr.y]="position.y"
                        [attr.text-anchor]="position.anchor"
                        [attr.dominant-baseline]="position.baseline"
                        fill="currentColor"
                        [attr.font-size]="position.fontSize"
                        [pBind]="ptm('rangeLabel')"
                    >
                        {{ currentRange()?.label }}
                    </text>
                }
            </svg>
            @if (showCenter()) {
                <div [class]="cx('center')" [style.left.%]="(m.cx / m.width) * 100" [style.top.%]="(m.cy / m.height) * 100" [attr.data-p-position]="m.centerAbove ? 'above' : 'center'" [pBind]="ptm('center')">
                    <ng-container *ngTemplateOutlet="centerTemplate()!; context: centerContext()" />
                </div>
            }
        </div>
    `,
    providers: [GaugeStyle, { provide: PARENT_INSTANCE, useExisting: Gauge }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.role]': 'role()',
        '[attr.aria-valuemin]': "role() === 'meter' ? bounds().min : null",
        '[attr.aria-valuemax]': "role() === 'meter' ? bounds().max : null",
        '[attr.aria-valuenow]': "role() === 'meter' ? currentValue() : null",
        '[attr.aria-valuetext]': "role() === 'meter' ? valueText() : null",
        '[attr.aria-label]': 'accessibleLabel()',
        '[attr.aria-labelledby]': 'accessibleLabelledBy()',
        '[style.width]': "type() !== 'linear' || orientation() === 'horizontal' ? cssSize() : null",
        '[style.height]': "type() === 'linear' && orientation() === 'vertical' ? cssSize() : null",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Gauge extends BaseComponent<GaugePassThrough> {
    componentName = 'Gauge';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(GaugeStyle);

    /** Locale of the numbers: the `locale` of `provideExhaustive`, then the `LOCALE_ID` of the application. */
    private readonly locale = injectLocale();

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(() => {
                const view = this.document.defaultView;

                this.rtl.set(!!view && view.getComputedStyle(this.el.nativeElement).direction === 'rtl');
                this.observeBody();
            });
        }
    }

    /** Measures the drawing area of a linear gauge, so that its text and ticks keep their size at any width or height. */
    private observeBody() {
        const body = this.bodyViewChild()?.nativeElement;
        const Observer = this.document.defaultView?.ResizeObserver;

        if (!body || !Observer) return;
        const observer = new Observer(() => {
            const width = Math.round(body.clientWidth);
            const height = Math.round(body.clientHeight);
            const current = this.bodySize();

            if (!current || current.width !== width || current.height !== height) this.bodySize.set({ width, height });
        });

        observer.observe(body);
        this.injector.get(DestroyRef).onDestroy(() => observer.disconnect());
    }

    /******************** Inputs ********************/

    /**
     * Shape of the gauge: a thick arc, a dial with a needle or a linear bar.
     * @defaultValue 'arc'
     * @group Props
     */
    readonly type = input<GaugeType>('arc');
    /**
     * Value to display, clamped between `min` and `max`. Null displays an empty gauge with the `noValue` text.
     * @defaultValue null
     * @group Props
     */
    readonly value = input<number | null, unknown>(null, { transform: numberOrNull });
    /**
     * Minimum of the scale.
     * @defaultValue 0
     * @group Props
     */
    readonly min = input<number, unknown>(0, { transform: (value: unknown) => numberOrNull(value) ?? 0 });
    /**
     * Maximum of the scale.
     * @defaultValue 100
     * @group Props
     */
    readonly max = input<number, unknown>(100, { transform: (value: unknown) => numberOrNull(value) ?? 100 });
    /**
     * Colored bands of the scale, for example good, warning and critical. Each range takes its `color`, else the theme color of its `severity`, else the success, warn and danger colors in order. The label of the range the value is in is displayed and read with the value.
     * @group Props
     */
    readonly ranges = input<GaugeRange[] | undefined>();
    /**
     * Ticks and labels of the scale; `true` for the default scale, `false` for none. Arc gauges have no scale by default, radial and linear gauges have one.
     * @group Props
     */
    readonly scale = input<GaugeScale | boolean | undefined>();
    /**
     * Whether the scale goes from the end to the start: counterclockwise, from right to left or from top to bottom.
     * @defaultValue false
     * @group Props
     */
    readonly reverse = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Angle where the scale starts, in degrees, 0 at the top and clockwise. Defaults to -90 for an arc and -135 for a radial gauge.
     * @group Props
     */
    readonly startAngle = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Angle where the scale ends, in degrees, 0 at the top and clockwise. Defaults to 90 for an arc and 135 for a radial gauge.
     * @group Props
     */
    readonly endAngle = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Direction of a linear gauge.
     * @defaultValue 'horizontal'
     * @group Props
     */
    readonly orientation = input<GaugeOrientation>('horizontal');
    /**
     * Thickness of the arc, of the bar or of the ranges of a dial, in units of the drawing: an arc gauge is about 200 units wide, a horizontal gauge 300. Defaults to 16 for an arc, 6 for a radial gauge and 12 for a linear gauge.
     * @group Props
     */
    readonly thickness = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Width of an arc, radial or horizontal gauge, height of a vertical one: a number of pixels or any CSS length. The drawing scales with it. Defaults to the `gauge.size` design token, the full width for a horizontal gauge.
     * @group Props
     */
    readonly size = input<number | string | undefined>();
    /**
     * Color of the value arc or bar, any CSS color. Defaults to the color of the range the value is in, else to the `gauge.value.background` design token.
     * @group Props
     */
    readonly color = input<string | undefined>();
    /**
     * Whether the value arc or bar takes the color of the range the value is in.
     * @defaultValue true
     * @group Props
     */
    readonly colorByRange = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Formats the value displayed and read by screen readers, for example `(value) => value + ' %'`. Defaults to the number formatted for the locale of the application.
     * @group Props
     */
    readonly valueFormatter = input<((value: number) => string) | undefined>();
    /**
     * Whether the value and the label of its range are displayed. When they are hidden, display the value elsewhere: the color and the needle are not enough for everyone.
     * @defaultValue true
     * @group Props
     */
    readonly showValue = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a change of value moves the arc, the needle or the pointer smoothly. The transition is disabled when the user prefers reduced motion.
     * @defaultValue true
     * @group Props
     */
    readonly animate = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Visible caption of the gauge, also its accessible name.
     * @group Props
     */
    readonly label = input<string | undefined>();
    /**
     * Role of the gauge: `meter`, or `img` for assistive technologies that do not support the meter role; the value text is then part of the accessible name.
     * @defaultValue 'meter'
     * @group Props
     */
    readonly role = input<GaugeRole>('meter');
    /**
     * Accessible name of the gauge. Defaults to the `label`, else to the `gauge` text of `labels`.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Id of the element that labels the gauge.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Text read by screen readers for the value. Defaults to the formatted value followed by the label of its range, for example "72 %, Warning".
     * @group Props
     */
    readonly ariaValueText = input<string | undefined>();
    /**
     * Texts of the component. They win over the `gauge` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<GaugeLabels> | undefined>();

    /******************** Templates ********************/

    /**
     * Custom content in the center of an arc or radial gauge, in place of the value text, for example a value with a unit and a caption.
     * @param {GaugeCenterTemplateContext} context - center context.
     * @group Templates
     */
    readonly centerTemplate = contentChild<TemplateRef<GaugeCenterTemplateContext>>('center', { descendants: false });

    /******************** State ********************/

    readonly labelId = uuid('pn_id_') + '_label';

    readonly clipId = uuid('pn_id_') + '_clip';

    readonly pathLength = PATH_LENGTH;

    readonly fallback = FALLBACK_COLORS;

    readonly font = FONT;

    /** Whether the page is right to left, read in the browser: a horizontal gauge then starts on the right. */
    readonly rtl = signal(false);

    /** Size of the drawing area in pixels, measured in the browser; the server draws linear gauges at a default size. */
    readonly bodySize = signal<{ width: number; height: number } | null>(null);

    readonly bodyViewChild = viewChild<ElementRef<HTMLDivElement>>('body');

    /**
     * The texts in use: the `labels` input, then the `gauge` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<GaugeLabels>('gauge', GAUGE_DEFAULT_LABELS, this.labels);

    /** Minimum and maximum, swapped when they are given in the wrong order. */
    readonly bounds = computed(() => {
        const min = this.min();
        const max = this.max();

        return min <= max ? { min, max } : { min: max, max: min };
    });

    /** Value clamped to the scale, null without value. */
    readonly currentValue = computed(() => {
        const value = this.value();
        const { min, max } = this.bounds();

        return value == null ? null : clamp(value, min, max);
    });

    readonly fraction = computed(() => {
        const value = this.currentValue();
        const { min, max } = this.bounds();

        return value == null ? 0 : fractionOf(value, min, max);
    });

    readonly resolvedRanges = computed(() => resolveRanges(this.ranges(), this.bounds().min, this.bounds().max));

    readonly currentRange = computed(() => activeRange(this.resolvedRanges(), this.currentValue()));

    private readonly numberFormat = computed(() => {
        try {
            return new Intl.NumberFormat(this.locale(), { maximumFractionDigits: 2 });
        } catch {
            return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
        }
    });

    readonly formattedValue = computed(() => {
        const value = this.currentValue();

        if (value == null) return this.mergedLabels().noValue;
        const formatter = this.valueFormatter();

        return formatter ? formatter(value) : this.numberFormat().format(value);
    });

    readonly valueText = computed(() => {
        if (this.ariaValueText()) return this.ariaValueText()!;
        const label = this.currentRange()?.label;

        return label ? `${this.formattedValue()}, ${label}` : this.formattedValue();
    });

    readonly accessibleLabelledBy = computed(() => {
        if (this.ariaLabelledBy()) return this.ariaLabelledBy();
        if (this.ariaLabel()) return null;

        return this.label() && this.role() === 'meter' ? this.labelId : null;
    });

    readonly accessibleLabel = computed(() => {
        const name = this.ariaLabel() || this.label() || this.mergedLabels().gauge;

        if (this.role() === 'img') return this.ariaLabelledBy() ? null : `${name}: ${this.valueText()}`;

        return this.accessibleLabelledBy() ? null : name;
    });

    readonly cssSize = computed(() => {
        const size = this.size();

        if (size == null || size === '') return null;

        return typeof size === 'number' || /^\d+(\.\d+)?$/.test(size) ? `${size}px` : size;
    });

    /** Color of the value: the `color` input, else a custom range color. The theme colors of the ranges are applied by classes. */
    readonly valueColor = computed(() => this.color() || (this.colorByRange() ? this.currentRange()?.color : null) || null);

    /** Severity of the range that colors the value, for its class. */
    readonly valueSeverity = computed(() => {
        const range = this.currentRange();

        return !this.color() && this.colorByRange() && range && !range.color ? range.severity : null;
    });

    readonly showCenter = computed(() => !!this.centerTemplate() && this.type() !== 'linear');

    readonly centerContext = computed<GaugeCenterTemplateContext>(() => ({
        $implicit: this.currentValue(),
        value: this.currentValue(),
        percent: round(this.fraction() * 100),
        formattedValue: this.formattedValue(),
        range: this.currentRange(),
        min: this.bounds().min,
        max: this.bounds().max
    }));

    /** Scale options, null without scale. */
    readonly scaleOptions = computed<GaugeScale | null>(() => {
        const scale = this.scale();

        if (scale === false) return null;
        if (scale === true || (scale == null && this.type() !== 'arc')) return {};

        return scale && typeof scale === 'object' ? scale : null;
    });

    readonly ticks = computed(() => {
        const scale = this.scaleOptions();
        const { min, max } = this.bounds();

        if (!scale) return { major: [], minor: [] };
        const type = this.type();

        let intervals = type === 'arc' ? 5 : 10;

        // A short linear gauge gets fewer ticks, so that its labels do not overlap.
        if (type === 'linear') {
            const vertical = this.orientation() === 'vertical';
            const size = this.bodySize();
            const length = vertical ? (size?.height ? size.height - 60 : VERTICAL_LENGTH) : (size?.width ? size.width : LINEAR_WIDTH) - 2 * LINEAR_PADDING;
            const labelLength = Math.max(this.formatTick(min).length, this.formatTick(max).length);
            const spacing = vertical ? 18 : labelLength * FONT.tickLabel * 0.6 + 6;

            intervals = clamp(Math.floor(length / spacing), 1, 10);
        }

        return scaleTicks(min, max, scale, intervals, type === 'radial' ? 5 : type === 'linear' ? 2 : 1);
    });

    formatTick(value: number): string {
        const formatter = this.scaleOptions()?.labelFormatter;

        return formatter ? formatter(value) : this.numberFormat().format(value);
    }

    readonly hasRangeLabels = computed(() => this.resolvedRanges().some((range) => !!range.label));

    readonly model = computed<GaugeModel>(() => (this.type() === 'linear' ? this.linearModel() : this.circularModel()));

    readonly dataP = computed(() =>
        this.cn({
            [this.type()]: true,
            [this.orientation()]: this.type() === 'linear',
            reverse: this.reverse(),
            animated: this.animate()
        })
    );

    /******************** Layout ********************/

    private angles(): { start: number; end: number } {
        const radial = this.type() === 'radial';
        let start = this.startAngle() ?? (radial ? -135 : -90);
        let end = this.endAngle() ?? (radial ? 135 : 90);

        if (Math.abs(end - start) < 1) {
            start = radial ? -135 : -90;
            end = radial ? 135 : 90;
        }
        if (Math.abs(end - start) > 359.9) end = start + Math.sign(end - start) * 359.9;

        return { start, end };
    }

    private circularModel(): GaugeModel {
        const first = this.buildCircular(0, 0);
        const box = first.box;
        const width = round(box.maxX - box.minX + 2 * PADDING);
        const height = round(box.maxY - box.minY + 2 * PADDING);
        const model = this.buildCircular(round(PADDING - box.minX), round(PADDING - box.minY)).model;

        return { ...model, width, height };
    }

    /** Draws an arc or radial gauge around a center, and measures it. */
    private buildCircular(cx: number, cy: number): { model: GaugeModel; box: Box } {
        const radial = this.type() === 'radial';
        const { start, end } = this.angles();
        const span = end - start;
        const reverse = this.reverse();
        const { min, max } = this.bounds();
        const angleOf = (value: number) => {
            const fraction = fractionOf(value, min, max);

            return start + (reverse ? 1 - fraction : fraction) * span;
        };
        const box = emptyBox();
        const showValue = this.showValue();
        const hasCenter = this.showCenter();
        const wide = Math.abs(span) > 200;
        const ticks = this.ticks();
        const labelsOn = this.scaleOptions()?.labels !== false;
        const model: GaugeModel = { width: 0, height: 0, cx, cy, ranges: [], rangeWidth: 4, majorTicks: [], minorTicks: [], tickLabels: [], centerAbove: !wide };
        const tickLine = (value: number, inner: number, outer: number): GaugeLine => {
            const angle = angleOf(value);
            const a = polar(cx, cy, inner, angle);
            const b = polar(cx, cy, outer, angle);

            return { x1: a.x, y1: a.y, x2: b.x, y2: b.y, value };
        };

        if (!radial) {
            const thickness = Math.max(1, this.thickness() ?? 16);
            const outer = ARC_RADIUS + thickness / 2;

            model.track = { d: arcPath(cx, cy, ARC_RADIUS, start, end), strokeWidth: thickness };
            model.value = {
                d: arcPath(cx, cy, ARC_RADIUS, reverse ? end : start, reverse ? start : end),
                strokeWidth: thickness,
                dash: this.dash(),
                visible: this.currentValue() != null && this.fraction() > 0,
                linecap: 'round'
            };
            for (const angle of arcExtremeAngles(start, end)) {
                const point = polar(cx, cy, outer, angle);

                grow(box, point.x, point.y);
            }
            for (const angle of [start, end]) {
                const point = polar(cx, cy, ARC_RADIUS, angle);

                grow(box, point.x, point.y, thickness / 2);
            }

            const bandRadius = ARC_RADIUS - thickness / 2 - 6;

            model.rangeWidth = 4;
            model.ranges = this.resolvedRanges().map((range) => ({ range, d: arcPath(cx, cy, bandRadius, angleOf(range.from), angleOf(range.to)) }));

            const tickStart = outer + 4;

            model.majorTicks = ticks.major.map((value) => tickLine(value, tickStart, tickStart + 6));
            model.minorTicks = ticks.minor.map((value) => tickLine(value, tickStart, tickStart + 3.5));
            if (labelsOn) {
                model.tickLabels = ticks.major.map((value) => {
                    const point = polar(cx, cy, tickStart + 16, angleOf(value));
                    const text = this.formatTick(value);

                    growText(box, point, FONT.tickLabel, text, 'middle', 'central');

                    return { ...point, text, value, anchor: 'middle' };
                });
            }
            for (const tick of model.majorTicks) grow(box, tick.x2, tick.y2);

            const valueY = wide ? cy + FONT.arcValue * 0.05 : cy - 4;

            if (showValue && !hasCenter) {
                model.valueText = { x: cx, y: round(valueY), anchor: 'middle', baseline: wide ? 'central' : 'auto', fontSize: FONT.arcValue };
                growText(box, model.valueText, FONT.arcValue, null, 'middle', model.valueText.baseline);
                if (this.hasRangeLabels()) {
                    model.rangeLabel = { x: cx, y: round(wide ? cy + 36 : cy + 20), anchor: 'middle', baseline: 'auto', fontSize: FONT.rangeLabel };
                    growText(box, model.rangeLabel, FONT.rangeLabel, null, 'middle', 'auto');
                }
            }
            grow(box, cx, cy);
        } else {
            const thickness = Math.max(1, this.thickness() ?? 6);
            const tickOuter = RADIAL_RADIUS;
            const bandRadius = tickOuter - 14 - thickness / 2;
            const labelRadius = bandRadius - thickness / 2 - 12;
            const needleLength = bandRadius + thickness / 2;
            const angle = angleOf(this.currentValue() ?? min);

            for (const extreme of arcExtremeAngles(start, end)) {
                const point = polar(cx, cy, tickOuter, extreme);

                grow(box, point.x, point.y);
            }
            model.track = { d: arcPath(cx, cy, bandRadius, start, end), strokeWidth: thickness };
            model.rangeWidth = thickness;
            model.ranges = this.resolvedRanges().map((range) => ({ range, d: arcPath(cx, cy, bandRadius, angleOf(range.from), angleOf(range.to)) }));
            model.majorTicks = ticks.major.map((value) => tickLine(value, tickOuter - 12, tickOuter));
            model.minorTicks = ticks.minor.map((value) => tickLine(value, tickOuter - 6, tickOuter));
            if (labelsOn) {
                model.tickLabels = ticks.major.map((value) => ({ ...polar(cx, cy, labelRadius, angleOf(value)), text: this.formatTick(value), value, anchor: 'middle' }));
            }
            model.needle = {
                d: `M ${round(cx - 3)} ${cy} L ${round(cx - 0.75)} ${round(cy - needleLength)} L ${round(cx + 0.75)} ${round(cy - needleLength)} L ${round(cx + 3)} ${cy} L ${round(cx + 2)} ${round(cy + 12)} L ${round(cx - 2)} ${round(cy + 12)} Z`,
                capRadius: 7,
                transform: `rotate(${round(angle)}deg)`,
                origin: `${cx}px ${cy}px`
            };
            grow(box, cx, cy, 12);
            model.centerAbove = false;

            if (showValue && !hasCenter) {
                const valueY = wide ? cy + 74 : cy + 36;

                model.valueText = { x: cx, y: round(valueY), anchor: 'middle', baseline: 'auto', fontSize: FONT.radialValue };
                growText(box, model.valueText, FONT.radialValue, null, 'middle', 'auto');
                if (this.hasRangeLabels()) {
                    model.rangeLabel = { x: cx, y: round(valueY + 18), anchor: 'middle', baseline: 'auto', fontSize: FONT.smallRangeLabel };
                    growText(box, model.rangeLabel, FONT.smallRangeLabel, null, 'middle', 'auto');
                }
            }
        }

        return { model, box };
    }

    private dash(): string {
        return `${round(this.fraction() * PATH_LENGTH)} ${PATH_LENGTH}`;
    }

    private linearModel(): GaugeModel {
        const vertical = this.orientation() === 'vertical';
        const thickness = Math.max(1, this.thickness() ?? 12);
        const showValue = this.showValue();
        const hasRangeLabels = this.hasRangeLabels();
        const ranges = this.resolvedRanges();
        const ticks = this.ticks();
        const labelsOn = this.scaleOptions()?.labels !== false;
        const { min, max } = this.bounds();
        const fraction = this.fraction();
        const model: GaugeModel = { width: 0, height: 0, cx: 0, cy: 0, ranges: [], rangeWidth: 4, majorTicks: [], minorTicks: [], tickLabels: [], centerAbove: false };

        if (!vertical) {
            const rtl = this.rtl();
            const flip = this.reverse() !== rtl;
            const measured = this.bodySize()?.width;
            const width = measured && measured >= 60 ? measured : LINEAR_WIDTH;
            const startX = LINEAR_PADDING;
            const length = width - 2 * LINEAR_PADDING;
            const xOf = (value: number) => {
                const position = fractionOf(value, min, max);

                return round(startX + (flip ? 1 - position : position) * length);
            };
            let y = 0;

            if (showValue) {
                model.valueText = { x: rtl ? width - LINEAR_PADDING : LINEAR_PADDING, y: 16, anchor: 'start', baseline: 'auto', fontSize: FONT.linearValue };
                if (hasRangeLabels) model.rangeLabel = { x: rtl ? LINEAR_PADDING : width - LINEAR_PADDING, y: 16, anchor: 'end', baseline: 'auto', fontSize: FONT.smallRangeLabel };
                y = 22;
            } else {
                y = 2;
            }

            model.pointer = { d: `M -5 ${y} L 5 ${y} L 0 ${y + 7} Z`, transform: `translate(${xOf(this.currentValue() ?? min)}px, 0px)` };
            const barTop = y + 9;

            model.track = { x: startX, y: barTop, width: length, height: thickness, rx: round(Math.min(thickness / 2, 6)) };
            model.value = {
                d: `M ${xOf(min)} ${round(barTop + thickness / 2)} L ${xOf(max)} ${round(barTop + thickness / 2)}`,
                strokeWidth: thickness,
                dash: this.dash(),
                visible: this.currentValue() != null && fraction > 0,
                linecap: 'butt'
            };
            y = barTop + thickness + 3;
            if (ranges.length) {
                model.ranges = ranges.map((range) => {
                    const a = xOf(range.from);
                    const b = xOf(range.to);

                    return { range, x: Math.min(a, b), y, width: round(Math.abs(b - a)), height: 4 };
                });
                y += 7;
            }
            if (ticks.major.length) {
                model.majorTicks = ticks.major.map((value) => ({ x1: xOf(value), y1: y, x2: xOf(value), y2: y + 7, value }));
                model.minorTicks = ticks.minor.map((value) => ({ x1: xOf(value), y1: y, x2: xOf(value), y2: y + 4, value }));
                y += 7;
                if (labelsOn) {
                    model.tickLabels = ticks.major.map((value) => ({ x: xOf(value), y: y + 9, text: this.formatTick(value), value, anchor: 'middle' }));
                    y += 16;
                }
            }

            return { ...model, width, height: round(y + PADDING) };
        }

        const reverse = this.reverse();
        let top = 4;

        if (showValue) {
            model.valueText = { x: VERTICAL_WIDTH / 2, y: 16, anchor: 'middle', baseline: 'auto', fontSize: FONT.linearValue };
            if (hasRangeLabels) model.rangeLabel = { x: VERTICAL_WIDTH / 2, y: 32, anchor: 'middle', baseline: 'auto', fontSize: FONT.smallRangeLabel };
            top = hasRangeLabels ? 42 : 26;
        }

        const axisTop = top + 6;
        const measured = this.bodySize()?.height;
        const length = measured && measured - axisTop - 8 >= 40 ? measured - axisTop - 8 : VERTICAL_LENGTH;
        const yOf = (value: number) => {
            const position = fractionOf(value, min, max);

            return round(axisTop + (reverse ? position : 1 - position) * length);
        };
        const barLeft = 36;
        let x = barLeft + thickness + 3;

        model.pointer = { d: `M ${barLeft - 9} -5 L ${barLeft - 9} 5 L ${barLeft - 2} 0 Z`, transform: `translate(0px, ${yOf(this.currentValue() ?? min)}px)` };
        model.track = { x: barLeft, y: axisTop, width: thickness, height: length, rx: round(Math.min(thickness / 2, 6)) };
        model.value = {
            d: `M ${round(barLeft + thickness / 2)} ${yOf(min)} L ${round(barLeft + thickness / 2)} ${yOf(max)}`,
            strokeWidth: thickness,
            dash: this.dash(),
            visible: this.currentValue() != null && fraction > 0,
            linecap: 'butt'
        };
        if (ranges.length) {
            model.ranges = ranges.map((range) => {
                const a = yOf(range.from);
                const b = yOf(range.to);

                return { range, x, y: Math.min(a, b), width: 4, height: round(Math.abs(b - a)) };
            });
            x += 7;
        }
        if (ticks.major.length) {
            model.majorTicks = ticks.major.map((value) => ({ x1: x, y1: yOf(value), x2: x + 7, y2: yOf(value), value }));
            model.minorTicks = ticks.minor.map((value) => ({ x1: x, y1: yOf(value), x2: x + 4, y2: yOf(value), value }));
            if (labelsOn) model.tickLabels = ticks.major.map((value) => ({ x: x + 11, y: yOf(value), text: this.formatTick(value), value, anchor: 'start' }));
        }

        return { ...model, width: VERTICAL_WIDTH, height: round(axisTop + length + 8) };
    }
}

@NgModule({
    imports: [Gauge, SharedModule],
    exports: [Gauge, SharedModule]
})
export class GaugeModule {}
