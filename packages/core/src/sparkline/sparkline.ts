import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, ElementRef, inject, input, LOCALE_ID, NgModule, output, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type {
    SparklineCurve,
    SparklineData,
    SparklineLabels,
    SparklineMarkers,
    SparklinePassThrough,
    SparklinePoint,
    SparklinePointChangeEvent,
    SparklineReference,
    SparklineSummary,
    SparklineTooltipTemplateContext,
    SparklineType
} from '@exhaustive-ui/core/types/sparkline';
import { uuid } from '@exhaustive-ui/utils';
import {
    areaPath,
    average,
    barPaths,
    barRect,
    barSlot,
    bulletBar,
    bulletRanges,
    definedValues,
    dotsPath,
    indexAt,
    lineCoordinates,
    linePath,
    maxOf,
    median,
    minOf,
    normalizeSparklineData,
    pointX,
    scaleX,
    scaleY,
    segments,
    sparklineDomain,
    SPARKLINE_VIEWBOX,
    winLossPaths,
    winLossRect
} from './sparklinegeometry';
import { SparklineStyle } from './style/sparklinestyle';

/**
 * Default texts of Sparkline. `{name}` placeholders are replaced by the values, and ICU plural messages choose the form for the count.
 * @group Constants
 */
export const SPARKLINE_DEFAULT_LABELS: SparklineLabels = {
    empty: 'No data',
    single: '1 value, {value}',
    range: '{count, plural, one {# value} other {# values}} from {min} to {max}',
    last: 'last {last}',
    up: 'up {change} from first',
    down: 'down {change} from first',
    unchanged: 'unchanged from first',
    reference: 'reference {reference}',
    winloss: '{count, plural, one {# result} other {# results}}, {wins, plural, one {# win} other {# wins}}, {losses, plural, one {# loss} other {# losses}}',
    bullet: 'value {value}',
    target: 'target {target}',
    point: '{label}: {value}',
    position: '{position} of {count}'
};

const optionalNumber = (value: unknown): number | undefined => {
    if (value == null || value === '') return undefined;
    const number = Number(value);

    return Number.isFinite(number) ? number : undefined;
};

const cssLength = (value: unknown): string | undefined => {
    if (value == null || value === '') return undefined;

    return typeof value === 'number' || /^\d+(\.\d+)?$/.test(String(value)) ? `${value}px` : String(value);
};

const referenceValue = (value: unknown): SparklineReference | undefined => {
    if (value == null || value === '') return undefined;
    if (value === 'average' || value === 'median' || value === 'min' || value === 'max') return value;

    return optionalNumber(value);
};

interface SparklineMarker {
    kind: 'all' | 'min' | 'max' | 'last';
    d: string;
}

interface SparklineActiveShape {
    kind: 'dot' | 'bar';
    negative: boolean;
    d: string;
    x: number;
    y: number;
}

/**
 * Sparkline is a word-sized chart drawn in SVG: a line, an area, bars, wins and losses or a bullet chart, for table cells, cards and KPIs.
 * @group Components
 */
@Component({
    selector: 'p-sparkline',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        <svg
            #svg
            xmlns="http://www.w3.org/2000/svg"
            [class]="cx('svg')"
            role="img"
            width="100%"
            height="100%"
            [attr.viewBox]="viewBox"
            preserveAspectRatio="none"
            [attr.tabindex]="focusable() ? 0 : null"
            [attr.aria-label]="accessibleName()"
            [attr.aria-labelledby]="ariaLabelledBy() || null"
            [attr.aria-describedby]="ariaLabelledBy() ? summaryId : null"
            [attr.aria-keyshortcuts]="focusable() && navigable() ? 'ArrowLeft ArrowRight Home End' : null"
            [attr.data-p-active]="activeShape() ? true : null"
            (pointermove)="onPointerMove($event)"
            (pointerdown)="onPointerMove($event)"
            (pointerleave)="onPointerLeave($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
            (keydown)="onKeyDown($event)"
            [pBind]="ptm('svg')"
        >
            @for (band of rangeBands(); track $index) {
                <rect [class]="cx('range')" [attr.data-p-range]="$index % 3" [attr.x]="band.x" y="0" [attr.width]="band.width" [attr.height]="viewBoxSize" fill="currentColor" [attr.fill-opacity]="0.35 - ($index % 3) * 0.1" [pBind]="ptm('range')" />
            }
            @if (areaD()) {
                <path [class]="cx('area')" [attr.d]="areaD()" fill="currentColor" fill-opacity="0.2" stroke="none" [style.fill]="color()" [pBind]="ptm('area')" />
            }
            @if (barsD()) {
                <path [class]="cx('bars')" [attr.d]="barsD()" fill="currentColor" [style.fill]="color()" [pBind]="ptm('bars')" />
            }
            @if (negativeBarsD()) {
                <path [class]="cx('negativeBars')" [attr.d]="negativeBarsD()" fill="currentColor" fill-opacity="0.6" [style.fill]="negativeColor()" [pBind]="ptm('negativeBars')" />
            }
            @if (baselineY() !== null) {
                <line [class]="cx('baseline')" x1="0" [attr.y1]="baselineY()" [attr.x2]="viewBoxSize" [attr.y2]="baselineY()" stroke="currentColor" stroke-opacity="0.4" stroke-width="1" vector-effect="non-scaling-stroke" [pBind]="ptm('baseline')" />
            }
            @if (lineD()) {
                <path
                    [class]="cx('line')"
                    [attr.d]="lineD()"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    vector-effect="non-scaling-stroke"
                    [style.stroke]="color()"
                    [style.stroke-width.px]="strokeWidth()"
                    [pBind]="ptm('line')"
                />
            }
            @if (referenceLineGeometry(); as ref) {
                <line
                    [class]="cx('referenceLine')"
                    [attr.x1]="ref.x1"
                    [attr.y1]="ref.y1"
                    [attr.x2]="ref.x2"
                    [attr.y2]="ref.y2"
                    stroke="currentColor"
                    [attr.stroke-width]="type() === 'bullet' ? 2 : 1"
                    [attr.stroke-dasharray]="type() === 'bullet' ? null : '3 2'"
                    vector-effect="non-scaling-stroke"
                    [pBind]="ptm('referenceLine')"
                />
            }
            @for (marker of markers(); track marker.kind) {
                <path
                    [class]="cx('marker', { kind: marker.kind })"
                    [attr.d]="marker.d"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="5"
                    stroke-linecap="round"
                    vector-effect="non-scaling-stroke"
                    [style.stroke]="marker.kind === 'all' || marker.kind === 'last' ? color() : null"
                    [pBind]="ptm('marker')"
                />
            }
            @if (activeShape(); as active) {
                @if (active.kind === 'dot') {
                    <path [class]="cx('activeMarker')" [attr.d]="active.d" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke" [style.stroke]="color()" [pBind]="ptm('activeMarker')" />
                } @else {
                    <path [class]="cx('activeBar', { negative: active.negative })" [attr.d]="active.d" fill="currentColor" [style.fill]="active.negative ? negativeColor() : color()" [pBind]="ptm('activeMarker')" />
                }
            }
        </svg>
        @if (tooltipPoint(); as point) {
            <div [class]="cx('tooltip')" aria-hidden="true" [style.left.px]="tooltipPosition().left" [style.top.px]="tooltipPosition().top" [pBind]="ptm('tooltip')">
                @if (tooltipTemplate()) {
                    <ng-container *ngTemplateOutlet="tooltipTemplate()!; context: { $implicit: point, point: point }" />
                } @else {
                    {{ tooltipText() }}
                }
            </div>
        }
        @if (ariaLabelledBy()) {
            <span [id]="summaryId" class="p-hidden-accessible" hidden>{{ summaryText() }}</span>
        }
        @if (focusable()) {
            <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
        }
    `,
    providers: [SparklineStyle, { provide: PARENT_INSTANCE, useExisting: Sparkline }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style.width]': 'widthStyle()',
        '[style.height]': 'heightStyle()',
        '[attr.data-p]': 'type()'
    },
    hostDirectives: [Bind]
})
export class Sparkline extends BaseComponent<SparklinePassThrough> {
    componentName = 'Sparkline';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(SparklineStyle);

    private readonly appLocale = inject(LOCALE_ID);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    /******************** Inputs ********************/

    /**
     * Values to draw: numbers, or `{ value, label }` objects whose label is shown in the tooltip. A null value leaves a gap.
     * @defaultValue []
     * @group Props
     */
    readonly data = input<SparklineData | null | undefined>([]);
    /**
     * Kind of chart: `line`, `area`, `bar` with negative values below the zero line, `winloss`, or `bullet`, the last value against the reference line as target.
     * @defaultValue 'line'
     * @group Props
     */
    readonly type = input<SparklineType>('line');
    /**
     * Lowest value of the scale. Defaults to the smallest value, 0 for bars and bullet charts.
     * @group Props
     */
    readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Highest value of the scale. Defaults to the largest value, the reference line and the ranges included.
     * @group Props
     */
    readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Width of the chart: a CSS length, or a number of pixels. The chart stretches to any width.
     * @defaultValue '6em'
     * @group Props
     */
    readonly width = input<string | number | undefined>('6em');
    /**
     * Height of the chart: a CSS length, or a number of pixels.
     * @defaultValue '1.5em'
     * @group Props
     */
    readonly height = input<string | number | undefined>('1.5em');
    /**
     * Width of the line, in pixels. Defaults to the `sparkline.line.width` design token.
     * @group Props
     */
    readonly strokeWidth = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Shape of the line: straight segments, or a smooth monotone curve that never overshoots the values.
     * @defaultValue 'linear'
     * @group Props
     */
    readonly curve = input<SparklineCurve>('linear');
    /**
     * Points of a line or an area marked with a dot: none, the last one, the lowest and the highest, or all of them.
     * @defaultValue 'none'
     * @group Props
     */
    readonly showMarkers = input<SparklineMarkers>('none');
    /**
     * A dashed horizontal line at a value or at a statistic of the data: `average`, `median`, `min` or `max`. In a bullet chart, the target.
     * @group Props
     */
    readonly referenceLine = input<SparklineReference | undefined, unknown>(undefined, { transform: referenceValue });
    /**
     * Thresholds of the qualitative ranges of a bullet chart, for example `[50, 75, 100]` for poor, fair and good. Each band runs from the previous threshold.
     * @group Props
     */
    readonly ranges = input<number[] | undefined>();
    /**
     * Color of the line, the area and the positive bars, any CSS color. Defaults to the `sparkline.color` design token.
     * @group Props
     */
    readonly color = input<string | undefined>();
    /**
     * Color of the negative bars and the losses, any CSS color. Defaults to the `sparkline.negative.color` design token.
     * @group Props
     */
    readonly negativeColor = input<string | undefined>();
    /**
     * Whether hovering or touching the chart shows the value of the nearest point in a tooltip, and the focused chart the value of the active point.
     * @defaultValue false
     * @group Props
     */
    readonly tooltip = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the chart is in the tab order. The arrow keys, Home and End then move between the points, which are announced to screen readers.
     * @defaultValue false
     * @group Props
     */
    readonly focusable = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Name of the chart, for example the metric. The summary of the values follows it in the accessible name: "Revenue: 12 values from 3 to 18, last 15, up 25% from first".
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Id of the element that labels the chart. The summary of the values is then its description.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Replaces the summary of the values in the accessible name. It receives the statistics of the data and the default summary as `text`.
     * @group Props
     */
    readonly summaryFormatter = input<((summary: SparklineSummary) => string) | undefined>();
    /**
     * Formats the values of the tooltip, the announcements and the summary. Defaults to the locale's number format with up to two decimals.
     * @group Props
     */
    readonly valueFormatter = input<((value: number) => string) | undefined>();
    /**
     * Locale of the default number format. Defaults to the application's `LOCALE_ID`.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Texts of the component. They win over the `sparkline` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<SparklineLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the active point changes, on hover or with the keyboard, when the tooltip is enabled or the chart is focusable.
     * @param {SparklinePointChangeEvent} event - Custom point change event.
     * @group Emits
     */
    readonly onPointChange = output<SparklinePointChangeEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of the tooltip.
     * @param {SparklineTooltipTemplateContext} context - tooltip context.
     * @group Templates
     */
    readonly tooltipTemplate = contentChild<TemplateRef<SparklineTooltipTemplateContext>>('tooltip', { descendants: false });

    readonly svgViewChild = viewChild<ElementRef<SVGSVGElement>>('svg');

    /******************** State ********************/

    readonly viewBoxSize = SPARKLINE_VIEWBOX;

    readonly viewBox = `0 0 ${SPARKLINE_VIEWBOX} ${SPARKLINE_VIEWBOX}`;

    readonly summaryId = uuid('pn_id_') + '_summary';

    /** Index of the active point, -1 when there is none. */
    readonly activeIndex = signal(-1);

    readonly tooltipPosition = signal({ left: 0, top: 0 });

    readonly announcement = signal('');

    readonly widthStyle = computed(() => cssLength(this.width()));

    readonly heightStyle = computed(() => cssLength(this.height()));

    readonly series = computed(() => normalizeSparklineData(this.data() as ReadonlyArray<unknown>));

    readonly defined = computed(() => definedValues(this.series().values));

    readonly isBar = computed(() => this.type() === 'bar' || this.type() === 'winloss');

    /** Index of the value a bullet chart shows: the last one. */
    readonly bulletIndex = computed(() => {
        const values = this.series().values;

        for (let i = values.length - 1; i >= 0; i--) if (values[i] !== null) return i;

        return -1;
    });

    /** Value of the reference line, a statistic resolved. */
    readonly reference = computed<number | null>(() => {
        const reference = this.referenceLine();

        if (reference == null) return null;
        if (typeof reference === 'number') return reference;
        const values = this.defined();

        switch (reference) {
            case 'average':
                return average(values);
            case 'median':
                return median(values);
            case 'min':
                return minOf(values);
            case 'max':
                return maxOf(values);
            default:
                return null;
        }
    });

    readonly thresholds = computed(() => (this.ranges() ?? []).map((value) => Number(value)).filter((value) => Number.isFinite(value)));

    readonly domain = computed<[number, number]>(() => {
        const type = this.type();
        const values = type === 'bullet' ? (this.bulletIndex() >= 0 ? [this.series().values[this.bulletIndex()]!] : []) : this.defined();

        return sparklineDomain(values, {
            min: this.min(),
            max: this.max(),
            includeZero: type === 'bar' || type === 'bullet',
            extra: type === 'bullet' ? [this.reference(), ...this.thresholds()] : [this.reference()]
        });
    });

    private readonly coordinates = computed(() => {
        const type = this.type();

        if (type !== 'line' && type !== 'area') return [];
        const [lo, hi] = this.domain();

        return lineCoordinates(this.series().values, lo, hi);
    });

    private readonly runs = computed(() => segments(this.coordinates()));

    readonly lineD = computed(() => (this.coordinates().length ? linePath(this.runs(), this.curve() === 'smooth') : ''));

    readonly areaD = computed(() => {
        if (this.type() !== 'area') return '';
        const [lo, hi] = this.domain();

        return areaPath(this.runs(), this.curve() === 'smooth', scaleY(Math.min(hi, Math.max(lo, 0)), lo, hi));
    });

    private readonly barGeometry = computed(() => {
        const values = this.series().values;

        switch (this.type()) {
            case 'bar': {
                const [lo, hi] = this.domain();

                return barPaths(values, lo, hi);
            }
            case 'winloss':
                return winLossPaths(values);
            case 'bullet': {
                const index = this.bulletIndex();
                const [lo, hi] = this.domain();

                return { positive: index >= 0 ? bulletBar(values[index]!, lo, hi) : '', negative: '' };
            }
            default:
                return { positive: '', negative: '' };
        }
    });

    readonly barsD = computed(() => this.barGeometry().positive);

    readonly negativeBarsD = computed(() => this.barGeometry().negative);

    readonly rangeBands = computed(() => {
        if (this.type() !== 'bullet') return [];
        const [lo, hi] = this.domain();

        return bulletRanges(this.thresholds(), lo, hi);
    });

    /** Vertical position of the zero line of bars with negative values and of a win-loss chart. */
    readonly baselineY = computed<number | null>(() => {
        if (this.type() === 'winloss') return this.defined().length ? SPARKLINE_VIEWBOX / 2 : null;
        if (this.type() !== 'bar') return null;
        const [lo, hi] = this.domain();

        return lo < 0 && hi > 0 && this.defined().length ? scaleY(0, lo, hi) : null;
    });

    readonly referenceLineGeometry = computed(() => {
        const reference = this.reference();
        const type = this.type();

        if (reference === null || type === 'winloss' || !this.defined().length) return null;
        const [lo, hi] = this.domain();

        if (type === 'bullet') {
            const x = scaleX(reference, lo, hi);

            return { x1: x, y1: 12, x2: x, y2: 88 };
        }

        const y = scaleY(reference, lo, hi);

        return { x1: 0, y1: y, x2: SPARKLINE_VIEWBOX, y2: y };
    });

    readonly markers = computed<SparklineMarker[]>(() => {
        const mode = this.showMarkers();
        const coordinates = this.coordinates();

        if (!coordinates.length || mode === 'none' || !mode) return [];
        const points = coordinates.filter((point) => !!point);

        if (!points.length) return [];

        if (mode === 'all') return [{ kind: 'all', d: dotsPath(points) }];
        if (mode === 'last') return [{ kind: 'last', d: dotsPath([points[points.length - 1]]) }];

        // The lowest and the highest values have the largest and the smallest y.
        let low = points[0];
        let high = points[0];

        for (const point of points) {
            if (point.y > low.y) low = point;
            if (point.y < high.y) high = point;
        }

        return low === high
            ? [{ kind: 'max', d: dotsPath([high]) }]
            : [
                  { kind: 'min', d: dotsPath([low]) },
                  { kind: 'max', d: dotsPath([high]) }
              ];
    });

    readonly interactive = computed(() => this.tooltip() || this.focusable());

    /** Whether there are points to move between. */
    readonly navigable = computed(() => this.type() !== 'bullet' && this.defined().length > 1);

    /**
     * The texts in use: the `labels` input, then the `sparkline` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<SparklineLabels>('sparkline', SPARKLINE_DEFAULT_LABELS, this.labels);

    /** Locale of the plural forms of the texts: the `locale` input, then the locale of the configuration, then `LOCALE_ID`. */
    private readonly textLocale = injectLocale(this.locale);

    private readonly numberFormat = computed(() => {
        try {
            return new Intl.NumberFormat(this.locale() || this.appLocale, { maximumFractionDigits: 2 });
        } catch {
            return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
        }
    });

    private readonly percentFormat = computed(() => {
        try {
            return new Intl.NumberFormat(this.locale() || this.appLocale, { style: 'percent', maximumFractionDigits: 1 });
        } catch {
            return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
        }
    });

    readonly format = computed<(value: number) => string>(() => {
        const formatter = this.valueFormatter();
        const numberFormat = this.numberFormat();

        return formatter ?? ((value: number) => numberFormat.format(value));
    });

    private readonly stats = computed(() => {
        const series = this.series();
        const values = this.defined();
        const type = this.type();
        let positives = 0;
        let negatives = 0;

        for (const value of values) {
            if (value > 0) positives++;
            else if (value < 0) negatives++;
        }

        const first = values.length ? values[0] : null;
        const last = type === 'bullet' && this.bulletIndex() >= 0 ? series.values[this.bulletIndex()] : values.length ? values[values.length - 1] : null;
        const change = first !== null && last !== null && first !== 0 ? ((last - first) / Math.abs(first)) * 100 : null;

        return { count: values.length, min: minOf(values), max: maxOf(values), first, last, change, positives, negatives };
    });

    /** The summary built from the labels, without `summaryFormatter`. */
    readonly defaultSummary = computed(() => {
        const labels = this.mergedLabels();
        const stats = this.stats();
        const format = this.format();
        const reference = this.reference();
        const type = this.type();

        if (!stats.count) return labels.empty;

        if (type === 'winloss') return this.fill(labels.winloss, { count: stats.count, wins: stats.positives, losses: stats.negatives });

        if (type === 'bullet') {
            const parts = [this.fill(labels.bullet, { value: format(stats.last!) })];

            if (reference !== null) parts.push(this.fill(labels.target, { target: format(reference) }));

            return parts.join(', ');
        }

        if (stats.count === 1) return this.fill(labels.single, { value: format(stats.first!) });

        const parts = [this.fill(labels.range, { count: stats.count, min: format(stats.min!), max: format(stats.max!) }), this.fill(labels.last, { last: format(stats.last!) })];

        if (stats.first === stats.last) parts.push(labels.unchanged);
        else if (stats.change !== null) parts.push(this.fill(stats.change > 0 ? labels.up : labels.down, { change: this.percentFormat().format(Math.abs(stats.change) / 100) }));

        if (reference !== null) parts.push(this.fill(labels.reference, { reference: format(reference) }));

        return parts.join(', ');
    });

    readonly summaryText = computed(() => {
        const formatter = this.summaryFormatter();
        const text = this.defaultSummary();

        if (!formatter) return text;
        const stats = this.stats();
        const format = this.format();

        return (
            formatter({
                type: this.type(),
                points: this.points(),
                count: stats.count,
                min: stats.min,
                max: stats.max,
                first: stats.first,
                last: stats.last,
                change: stats.change,
                reference: this.reference(),
                positives: stats.positives,
                negatives: stats.negatives,
                text,
                format
            }) ?? ''
        );
    });

    readonly accessibleName = computed(() => {
        if (this.ariaLabelledBy()) return null;
        const label = this.ariaLabel();
        const summary = this.summaryText();

        if (label && summary) return `${label}: ${summary}`;

        return label || summary || null;
    });

    /******************** Active point ********************/

    readonly activePoint = computed<SparklinePoint | null>(() => this.pointAt(this.activeIndex()));

    readonly activeShape = computed<SparklineActiveShape | null>(() => {
        const point = this.activePoint();

        if (!point) return null;
        const count = this.series().values.length;
        const [lo, hi] = this.domain();

        switch (this.type()) {
            case 'line':
            case 'area': {
                const x = pointX(point.index, count);
                const y = scaleY(point.value, lo, hi);

                return { kind: 'dot', negative: false, d: dotsPath([{ x, y }]), x, y };
            }
            case 'bar': {
                const { x, width } = barSlot(point.index, count);

                return { kind: 'bar', negative: point.value < 0, d: barRect(point.index, count, point.value, lo, hi), x: x + width / 2, y: Math.min(scaleY(point.value, lo, hi), scaleY(Math.min(hi, Math.max(lo, 0)), lo, hi)) };
            }
            case 'winloss': {
                const { x, width } = barSlot(point.index, count);

                return { kind: 'bar', negative: point.value < 0, d: winLossRect(point.index, count, point.value), x: x + width / 2, y: point.value < 0 ? SPARKLINE_VIEWBOX / 2 : 0 };
            }
            default:
                return null;
        }
    });

    /** Point shown in the tooltip. */
    readonly tooltipPoint = computed(() => (this.tooltip() ? this.activePoint() : null));

    readonly tooltipText = computed(() => {
        const point = this.activePoint();

        if (!point) return '';

        return this.type() === 'bullet' ? this.defaultSummary() : this.pointText(point);
    });

    /******************** Template helpers ********************/

    labelOf(key: keyof SparklineLabels): string {
        return this.mergedLabels()[key];
    }

    /** Fills the placeholders of a text, with the plural rules of the locale. */
    private fill(text: string, values: Record<string, string | number>): string {
        return formatMessage(text, values, this.textLocale());
    }

    /** All the points with a value, formatted. */
    points(): SparklinePoint[] {
        const { values } = this.series();
        const result: SparklinePoint[] = [];

        values.forEach((value, index) => {
            if (value !== null) result.push(this.pointAt(index)!);
        });

        return result;
    }

    /** The point at an index, or null for a gap or an index out of range. */
    pointAt(index: number): SparklinePoint | null {
        const { values, labels } = this.series();
        const value = index >= 0 && index < values.length ? values[index] : null;

        if (value === null) return null;

        return { index, value, label: labels[index], formattedValue: this.format()(value) };
    }

    /** Text of a point: its label and its value. */
    pointText(point: SparklinePoint): string {
        return point.label ? this.fill(this.labelOf('point'), { label: point.label, value: point.formattedValue }) : point.formattedValue;
    }

    /******************** Interaction ********************/

    onPointerMove(event: PointerEvent) {
        if (!this.interactive() || !this.defined().length) return;

        if (this.type() === 'bullet') {
            this.activate(this.bulletIndex(), event);

            return;
        }

        const svg = this.svgViewChild()?.nativeElement;

        if (!svg) return;
        const rect = svg.getBoundingClientRect();

        if (!rect.width) return;
        const count = this.series().values.length;

        this.activate(this.nearestDefined(indexAt((event.clientX - rect.left) / rect.width, count, this.isBar())), event);
    }

    onPointerLeave(event: PointerEvent) {
        if (this.activeIndex() < 0) return;
        if (this.isFocused()) return;
        this.activate(-1, event);
    }

    onFocus(event: FocusEvent) {
        if (!this.focusable() || !this.defined().length) return;
        if (this.activeIndex() < 0) this.activate(this.type() === 'bullet' ? this.bulletIndex() : this.lastDefined(), event);
    }

    onBlur(event: FocusEvent) {
        this.announcement.set('');
        this.activate(-1, event);
    }

    onKeyDown(event: KeyboardEvent) {
        if (!this.focusable() || !this.defined().length) return;
        let target: number;
        const current = this.activeIndex();

        switch (event.key) {
            case 'ArrowRight':
                if (!this.navigable()) return;
                target = this.nextDefined(current, 1);
                break;
            case 'ArrowLeft':
                if (!this.navigable()) return;
                target = this.nextDefined(current, -1);
                break;
            case 'Home':
                if (!this.navigable()) return;
                target = this.nextDefined(-1, 1);
                break;
            case 'End':
                if (!this.navigable()) return;
                target = this.lastDefined();
                break;
            case 'Escape':
                if (current < 0) return;
                event.preventDefault();
                this.activate(-1, event);
                this.announcement.set('');

                return;
            default:
                return;
        }

        event.preventDefault();
        if (target < 0) target = current;
        this.activate(target, event);
        this.announce(target);
    }

    /******************** Internals ********************/

    private isFocused(): boolean {
        const svg = this.svgViewChild()?.nativeElement;

        return !!svg && isPlatformBrowser(this.platformId) && this.document.activeElement === svg;
    }

    private announce(index: number) {
        const point = this.pointAt(index);

        if (!point) return;
        const values = this.series().values;
        let position = 0;

        for (let i = 0; i <= index; i++) if (values[i] !== null) position++;
        this.announcement.set(`${this.pointText(point)}, ${this.fill(this.labelOf('position'), { position, count: this.defined().length })}`);
    }

    private lastDefined(): number {
        return this.nextDefined(this.series().values.length, -1);
    }

    /** The next index with a value in a direction, or the current one at the end. */
    private nextDefined(from: number, step: 1 | -1): number {
        const values = this.series().values;

        for (let i = from + step; i >= 0 && i < values.length; i += step) if (values[i] !== null) return i;

        return from >= 0 && from < values.length && values[from] !== null ? from : -1;
    }

    /** The index with a value closest to an index. */
    private nearestDefined(index: number): number {
        const values = this.series().values;

        if (index < 0) return -1;
        if (values[index] !== null) return index;

        for (let offset = 1; offset < values.length; offset++) {
            if (index - offset >= 0 && values[index - offset] !== null) return index - offset;
            if (index + offset < values.length && values[index + offset] !== null) return index + offset;
        }

        return -1;
    }

    private activate(index: number, event?: Event) {
        if (index === this.activeIndex()) return;
        this.activeIndex.set(index);
        if (index >= 0) this.positionTooltip();
        this.onPointChange.emit({ originalEvent: event, point: this.pointAt(index) });
    }

    /** Places the tooltip above the active point, measured only while the user interacts. */
    private positionTooltip() {
        if (!this.tooltip() || !isPlatformBrowser(this.platformId)) return;
        const svg = this.svgViewChild()?.nativeElement;
        const host = this.el.nativeElement as HTMLElement;

        if (!svg) return;
        const svgRect = svg.getBoundingClientRect();
        const hostRect = host.getBoundingClientRect();
        let x: number;
        let y: number;

        if (this.type() === 'bullet') {
            const [lo, hi] = this.domain();
            const values = this.series().values;

            x = scaleX(values[this.bulletIndex()] ?? 0, lo, hi);
            y = 0;
        } else {
            const shape = this.activeShape();

            x = shape?.x ?? 0;
            y = shape?.y ?? 0;
        }

        this.tooltipPosition.set({
            left: Math.round(svgRect.left - hostRect.left + (x / SPARKLINE_VIEWBOX) * svgRect.width),
            top: Math.round(svgRect.top - hostRect.top + (y / SPARKLINE_VIEWBOX) * svgRect.height)
        });
    }
}

@NgModule({
    imports: [Sparkline, SharedModule],
    exports: [Sparkline, SharedModule]
})
export class SparklineModule {}
