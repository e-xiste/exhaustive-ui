import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, DestroyRef, ElementRef, inject, input, LOCALE_ID, NgModule, output, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type { HeatmapAxisPosition, HeatmapCell, HeatmapCellClickEvent, HeatmapData, HeatmapDatum, HeatmapLabels, HeatmapLevelColor, HeatmapPassThrough, HeatmapScaleType, HeatmapTooltipTemplateContext } from '@exhaustive-ui/core/types/heatmap';
import { uuid } from '@exhaustive-ui/utils';
import { createHeatmapScale, heatmapGridMove, heatmapLegend, heatmapLevel, heatmapLevelColor, heatmapNumberFormat, heatmapSteps, heatmapTextWidth, optionalNumber } from './heatmapscale';
import { HeatmapStyle } from './style/heatmapstyle';

/**
 * Default texts of Heatmap. `{name}` placeholders are replaced by the values, and ICU plural messages choose the form for the count.
 * @group Constants
 */
export const HEATMAP_DEFAULT_LABELS: HeatmapLabels = {
    cell: '{y}, {x}: {value}',
    empty: 'no data',
    summary: '{rows, plural, one {# row} other {# rows}} by {columns, plural, one {# column} other {# columns}}, values from {min} to {max}',
    emptyCount: '{count, plural, one {# empty cell} other {# empty cells}}',
    sequential: '{steps, plural, one {# color level} other {# color levels}}, darker for higher values',
    diverging: '{steps, plural, one {# color level} other {# color levels}}, two colors below and above {center}',
    noData: 'No data'
};

/** Font size of the axis labels in pixels, used to lay them out without measuring them. */
const FONT_SIZE = 12;

/** Height of the row of the x axis labels. */
const X_AXIS_HEIGHT = 24;

/** Space between the labels of the y axis and the cells. */
const AXIS_GAP = 8;

/** Width drawn on the server and before the first measure. */
const DEFAULT_WIDTH = 640;

const positiveNumber = (fallback: number) => (value: unknown) => {
    const number = optionalNumber(value);

    return number !== undefined && number >= 0 ? number : fallback;
};

interface HeatmapMatrix {
    xLabels: string[];
    yLabels: string[];
    values: (number | null)[][];
}

interface HeatmapRenderedCell extends HeatmapCell {
    key: string;
    name: string;
    color: HeatmapLevelColor;
}

/** Normalizes a matrix or a list of `{ x, y, value }` into rows of values with their labels. */
export function normalizeHeatmapData(data: HeatmapData | null | undefined, xLabels?: ReadonlyArray<string> | null, yLabels?: ReadonlyArray<string> | null): HeatmapMatrix {
    const list = (data ?? []) as ReadonlyArray<unknown>;
    const xs = [...(xLabels ?? [])].map(String);
    const ys = [...(yLabels ?? [])].map(String);
    const toValue = (value: unknown): number | null => {
        if (value == null || value === '') return null;
        const number = Number(value);

        return Number.isFinite(number) ? number : null;
    };

    if (list.length && list.every((row) => Array.isArray(row))) {
        const rows = list as ReadonlyArray<ReadonlyArray<unknown>>;
        const columns = Math.max(xs.length, ...rows.map((row) => row.length));
        const count = Math.max(ys.length, rows.length);

        return {
            xLabels: Array.from({ length: columns }, (_, i) => xs[i] ?? String(i + 1)),
            yLabels: Array.from({ length: count }, (_, i) => ys[i] ?? String(i + 1)),
            values: Array.from({ length: count }, (_, r) => Array.from({ length: columns }, (_, c) => toValue(rows[r]?.[c])))
        };
    }

    const resolve = (labels: string[], key: unknown): number => {
        if (typeof key === 'number' && Number.isInteger(key) && key >= 0 && (key < labels.length || !labels.includes(String(key)))) {
            while (labels.length <= key) labels.push(String(labels.length + 1));

            return key;
        }

        const label = String(key);
        const index = labels.indexOf(label);

        if (index >= 0) return index;
        labels.push(label);

        return labels.length - 1;
    };
    const cells: { r: number; c: number; value: number | null }[] = [];

    for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const datum = item as HeatmapDatum;

        cells.push({ c: resolve(xs, datum.x), r: resolve(ys, datum.y), value: toValue(datum.value) });
    }

    const values = Array.from({ length: ys.length }, () => Array.from({ length: xs.length }, () => null as number | null));

    for (const { r, c, value } of cells) {
        if (value === null) continue;
        values[r][c] = (values[r][c] ?? 0) + value;
    }

    return { xLabels: xs, yLabels: ys, values };
}

/**
 * Heatmap shows a value per cell of a matrix of x and y categories with a color scale, drawn in SVG with no dependency.
 * @group Components
 */
@Component({
    selector: 'p-heatmap',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        <div #body [class]="cx('body')" [pBind]="ptm('body')">
            <svg
                #svg
                xmlns="http://www.w3.org/2000/svg"
                [class]="cx('svg')"
                role="grid"
                [attr.width]="layout().width"
                [attr.height]="layout().height"
                [attr.viewBox]="'0 0 ' + layout().width + ' ' + layout().height"
                [attr.aria-label]="ariaLabel() || null"
                [attr.aria-labelledby]="ariaLabelledBy() || null"
                [attr.aria-describedby]="summaryId"
                [attr.aria-rowcount]="matrix().yLabels.length + 1"
                [attr.aria-colcount]="matrix().xLabels.length + 1"
                (keydown)="onKeyDown($event)"
                (click)="onClick($event)"
                (pointerover)="onPointerOver($event)"
                (pointerleave)="onPointerLeave()"
                (focusin)="onFocusIn($event)"
                (focusout)="onFocusOut($event)"
                [pBind]="ptm('svg')"
            >
                <g role="row" aria-rowindex="1" [class]="cx('xAxis')" [pBind]="ptm('xAxis')">
                    @for (label of matrix().xLabels; track $index) {
                        <text
                            role="columnheader"
                            [attr.aria-colindex]="$index + 2"
                            [class]="cx('xAxisLabel')"
                            [attr.x]="layout().x($index) + layout().cellWidth / 2"
                            [attr.y]="layout().xAxisY"
                            text-anchor="middle"
                            dominant-baseline="central"
                            fill="currentColor"
                            [attr.opacity]="$index % layout().labelStep === 0 ? null : 0"
                            [pBind]="ptm('xAxisLabel')"
                        >
                            {{ label }}
                        </text>
                    }
                </g>
                @for (row of rows(); track $index; let r = $index) {
                    <g role="row" [attr.aria-rowindex]="r + 2" [class]="cx('row')" [pBind]="ptm('row')">
                        <text
                            role="rowheader"
                            aria-colindex="1"
                            [class]="cx('yAxisLabel')"
                            [attr.x]="layout().yLabelX"
                            [attr.y]="layout().y(r) + cellHeight() / 2"
                            [attr.text-anchor]="rtl() ? 'start' : 'end'"
                            dominant-baseline="central"
                            fill="currentColor"
                            [pBind]="ptm('yAxisLabel')"
                        >
                            {{ matrix().yLabels[r] }}
                        </text>
                        @for (cell of row; track cell.key) {
                            <g
                                role="gridcell"
                                [class]="cx('cell', { cell })"
                                [attr.aria-colindex]="cell.x + 2"
                                [attr.aria-label]="cell.name"
                                [attr.tabindex]="cell.y === activePosition().row && cell.x === activePosition().col ? 0 : -1"
                                [attr.data-p-cell]="cell.key"
                                [attr.data-p-side]="cell.color.side"
                                [attr.data-p-level]="cell.value === null ? null : cell.level"
                                [attr.data-p-tone]="cell.value === null ? null : cell.color.tone"
                                [attr.data-p-empty]="cell.value === null ? true : null"
                                [style.--p-heatmap-intensity]="cell.color.intensity"
                                [pBind]="ptm('cell')"
                            >
                                <rect
                                    [class]="cx('cellRect')"
                                    [attr.x]="layout().x(cell.x) + gap() / 2"
                                    [attr.y]="layout().y(cell.y) + gap() / 2"
                                    [attr.width]="layout().cellWidth - gap()"
                                    [attr.height]="cellHeight() - gap()"
                                    fill="currentColor"
                                    [attr.fill-opacity]="cell.value === null ? 0.06 : 0.15 + 0.85 * cell.color.position"
                                    [style.fill]="cell.color.color ?? null"
                                    [pBind]="ptm('cellRect')"
                                />
                                @if (showValues() && cell.value !== null) {
                                    <text
                                        aria-hidden="true"
                                        [class]="cx('cellLabel')"
                                        [attr.x]="layout().x(cell.x) + layout().cellWidth / 2"
                                        [attr.y]="layout().y(cell.y) + cellHeight() / 2"
                                        text-anchor="middle"
                                        dominant-baseline="central"
                                        fill="currentColor"
                                        [style.fill]="cell.color.textColor ?? null"
                                        [pBind]="ptm('cellLabel')"
                                    >
                                        {{ cell.formattedValue }}
                                    </text>
                                }
                            </g>
                        }
                    </g>
                }
            </svg>
        </div>
        @if (tooltipCell(); as cell) {
            <div [class]="cx('tooltip')" aria-hidden="true" [style.left.px]="tooltipPosition().left" [style.top.px]="tooltipPosition().top" [pBind]="ptm('tooltip')">
                @if (tooltipTemplate()) {
                    <ng-container *ngTemplateOutlet="tooltipTemplate()!; context: { $implicit: cell, cell: cell }" />
                } @else {
                    {{ cell.name }}
                }
            </div>
        }
        @if (legend() && hasValues()) {
            <div [class]="cx('legend')" aria-hidden="true" [pBind]="ptm('legend')">
                <span [class]="cx('legendLabel')" [pBind]="ptm('legendLabel')">{{ format()(colorScale().min) }}</span>
                @for (item of legendItems(); track item.level) {
                    <span [class]="cx('legendSwatch')" [attr.data-p-side]="item.side" [style.--p-heatmap-intensity]="item.intensity" [style.background]="item.color ?? null" [pBind]="ptm('legendSwatch')"></span>
                }
                <span [class]="cx('legendLabel')" [pBind]="ptm('legendLabel')">{{ format()(colorScale().max) }}</span>
            </div>
        }
        <span [id]="summaryId" class="p-hidden-accessible" [pBind]="ptm('summary')">{{ summaryText() }}</span>
    `,
    providers: [HeatmapStyle, { provide: PARENT_INSTANCE, useExisting: Heatmap }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'scale()'
    },
    hostDirectives: [Bind]
})
export class Heatmap extends BaseComponent<HeatmapPassThrough> {
    componentName = 'Heatmap';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(HeatmapStyle);

    private readonly appLocale = inject(LOCALE_ID);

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

    /******************** Inputs ********************/

    /**
     * Values of the cells: a matrix of rows of values, in the order of `yLabels` and `xLabels`, or a list of `{ x, y, value }` whose x and y are labels or indexes. A null value leaves the cell empty; repeated cells are added up.
     * @defaultValue []
     * @group Props
     */
    readonly data = input<HeatmapData | null | undefined>([]);
    /**
     * Labels of the columns, from left to right. Missing labels are numbered, and categories of the data that are not listed are added after them.
     * @group Props
     */
    readonly xLabels = input<ReadonlyArray<string> | null | undefined>();
    /**
     * Labels of the rows, from top to bottom.
     * @group Props
     */
    readonly yLabels = input<ReadonlyArray<string> | null | undefined>();
    /**
     * Kind of color scale: `sequential`, light to dark shades of the primary color, or `diverging`, two colors on each side of a neutral `center`.
     * @defaultValue 'sequential'
     * @group Props
     */
    readonly scale = input<HeatmapScaleType>('sequential');
    /**
     * Number of color levels. Defaults to 5 for a sequential scale and 7 for a diverging one.
     * @group Props
     */
    readonly steps = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Custom colors of the levels, from the lowest values to the highest, any CSS colors. They set the number of levels and replace the design tokens.
     * @group Props
     */
    readonly colors = input<ReadonlyArray<string> | null | undefined>();
    /**
     * Lowest value of the scale. Defaults to the smallest value.
     * @group Props
     */
    readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Highest value of the scale. Defaults to the largest value.
     * @group Props
     */
    readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Neutral middle of a diverging scale. Without `min` and `max`, the scale is symmetric around it.
     * @defaultValue 0
     * @group Props
     */
    readonly center = input<number, unknown>(0, { transform: (value: unknown) => optionalNumber(value) ?? 0 });
    /**
     * Whether the cells show their value, in black or white, whichever contrasts most with the color of the cell; browsers without relative colors use the label colors of the tone of the level.
     * @defaultValue false
     * @group Props
     */
    readonly showValues = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether hovering or focusing a cell shows its labels and value in a tooltip.
     * @defaultValue true
     * @group Props
     */
    readonly tooltip = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the color scale is shown below the grid, from the lowest value to the highest.
     * @defaultValue true
     * @group Props
     */
    readonly legend = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Position of the labels of the columns.
     * @defaultValue 'top'
     * @group Props
     */
    readonly xAxisPosition = input<HeatmapAxisPosition>('top');
    /**
     * Height of the cells, in pixels. Their width fills the available space.
     * @defaultValue 32
     * @group Props
     */
    readonly cellHeight = input<number, unknown>(32, { transform: positiveNumber(32) });
    /**
     * Smallest width of the cells, in pixels. Under it, the grid scrolls horizontally.
     * @defaultValue 24
     * @group Props
     */
    readonly minCellWidth = input<number, unknown>(24, { transform: positiveNumber(24) });
    /**
     * Space between the cells, in pixels.
     * @defaultValue 2
     * @group Props
     */
    readonly cellGap = input<number, unknown>(2, { transform: positiveNumber(2) });
    /**
     * Formats the values of the cells, the tooltip, the legend and the summary. Defaults to the locale's number format with up to two decimals.
     * @group Props
     */
    readonly valueFormatter = input<((value: number) => string) | undefined>();
    /**
     * Locale of the default number format. Defaults to the application's `LOCALE_ID`.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Accessible name of the grid.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Id of the element that labels the grid.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Texts of the component. They win over the `heatmap` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<HeatmapLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a cell is clicked, or activated with Enter or Space.
     * @param {HeatmapCellClickEvent} event - Custom cell click event.
     * @group Emits
     */
    readonly cellClick = output<HeatmapCellClickEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of the tooltip.
     * @param {HeatmapTooltipTemplateContext} context - tooltip context.
     * @group Templates
     */
    readonly tooltipTemplate = contentChild<TemplateRef<HeatmapTooltipTemplateContext>>('tooltip', { descendants: false });

    readonly bodyViewChild = viewChild<ElementRef<HTMLDivElement>>('body');

    readonly svgViewChild = viewChild<ElementRef<SVGSVGElement>>('svg');

    /******************** State ********************/

    readonly summaryId = uuid('pn_id_') + '_summary';

    /** Whether the page is right to left, read in the browser: the rows then start on the right. */
    readonly rtl = signal(false);

    /** Width available to the grid, measured in the browser. */
    readonly measuredWidth = signal<number | null>(null);

    /** Cell that has the roving tabindex. */
    readonly focusPosition = signal({ row: 0, col: 0 });

    readonly hoveredKey = signal<string | null>(null);

    readonly focused = signal(false);

    /** Whether Escape hid the tooltip of the focused cell. */
    readonly tooltipDismissed = signal(false);

    readonly tooltipPosition = signal({ left: 0, top: 0 });

    /**
     * The texts in use: the `labels` input, then the `heatmap` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<HeatmapLabels>('heatmap', HEATMAP_DEFAULT_LABELS, this.labels);

    /** Locale of the plural forms of the texts: the `locale` input, then the locale of the configuration, then `LOCALE_ID`. */
    private readonly textLocale = injectLocale(this.locale);

    readonly matrix = computed(() => normalizeHeatmapData(this.data(), this.xLabels(), this.yLabels()));

    readonly values = computed(() => {
        const result: number[] = [];

        for (const row of this.matrix().values) for (const value of row) if (value !== null) result.push(value);

        return result;
    });

    readonly hasValues = computed(() => this.values().length > 0);

    readonly levelCount = computed(() => heatmapSteps(this.scale(), this.steps(), this.colors()));

    readonly colorScale = computed(() => createHeatmapScale(this.values(), { type: this.scale(), steps: this.levelCount(), min: this.min(), max: this.max(), center: this.center() }));

    readonly legendItems = computed(() => heatmapLegend(this.colorScale(), this.colors()));

    private readonly numberFormat = computed(() => heatmapNumberFormat(this.locale() || this.appLocale));

    readonly format = computed<(value: number) => string>(() => {
        const formatter = this.valueFormatter();
        const numberFormat = this.numberFormat();

        return formatter ?? ((value: number) => numberFormat.format(value));
    });

    readonly gap = computed(() => Math.min(this.cellGap(), this.cellHeight() / 2));

    readonly rows = computed<HeatmapRenderedCell[][]>(() => {
        const { xLabels, yLabels, values } = this.matrix();
        const scale = this.colorScale();
        const colors = this.colors();
        const format = this.format();
        const labels = this.mergedLabels();

        return values.map((row, y) =>
            row.map((value, x) => {
                const level = heatmapLevel(value, scale);
                const formattedValue = value === null ? labels.empty : format(value);

                return {
                    key: `${y}-${x}`,
                    x,
                    y,
                    xLabel: xLabels[x],
                    yLabel: yLabels[y],
                    value,
                    formattedValue,
                    level,
                    color: heatmapLevelColor(level, scale, colors),
                    name: formatMessage(labels.cell, { x: xLabels[x], y: yLabels[y], value: formattedValue }, this.textLocale())
                };
            })
        );
    });

    readonly layout = computed(() => {
        const { xLabels, yLabels } = this.matrix();
        const columns = Math.max(1, xLabels.length);
        const width = this.measuredWidth() ?? DEFAULT_WIDTH;
        const rtl = this.rtl();
        const labelWidth = Math.max(0, ...yLabels.map((label) => heatmapTextWidth(label, FONT_SIZE)));
        const yAxisWidth = yLabels.length ? Math.min(labelWidth + AXIS_GAP, Math.round(width * 0.4)) : 0;
        const cellWidth = Math.max(this.minCellWidth(), (width - yAxisWidth) / columns);
        const svgWidth = Math.ceil(yAxisWidth + cellWidth * columns);
        const xLabelWidth = Math.max(0, ...xLabels.map((label) => heatmapTextWidth(label, FONT_SIZE))) + 6;
        const top = this.xAxisPosition() !== 'bottom';
        const gridTop = top ? X_AXIS_HEIGHT : 0;
        const cellHeight = this.cellHeight();

        return {
            width: svgWidth,
            height: X_AXIS_HEIGHT + yLabels.length * cellHeight,
            cellWidth,
            labelStep: Math.max(1, Math.ceil(xLabelWidth / cellWidth)),
            xAxisY: top ? X_AXIS_HEIGHT / 2 : gridTop + yLabels.length * cellHeight + X_AXIS_HEIGHT / 2,
            yLabelX: rtl ? svgWidth - yAxisWidth + AXIS_GAP / 2 : yAxisWidth - AXIS_GAP / 2,
            x: (col: number) => (rtl ? svgWidth - yAxisWidth - (col + 1) * cellWidth : yAxisWidth + col * cellWidth),
            y: (row: number) => gridTop + row * cellHeight
        };
    });

    /** The focusable cell, kept inside the grid when the data shrinks. */
    readonly activePosition = computed(() => {
        const { row, col } = this.focusPosition();
        const { xLabels, yLabels } = this.matrix();

        return { row: Math.max(0, Math.min(row, yLabels.length - 1)), col: Math.max(0, Math.min(col, xLabels.length - 1)) };
    });

    readonly tooltipCell = computed<HeatmapRenderedCell | null>(() => {
        if (!this.tooltip()) return null;
        const hovered = this.hoveredKey();

        if (hovered) return this.cellByKey(hovered);
        if (!this.focused() || this.tooltipDismissed()) return null;
        const { row, col } = this.activePosition();

        return this.rows()[row]?.[col] ?? null;
    });

    readonly summaryText = computed(() => {
        const labels = this.mergedLabels();
        const { xLabels, yLabels } = this.matrix();
        const values = this.values();

        if (!values.length) return labels.noData;
        const format = this.format();
        const scale = this.colorScale();
        const locale = this.textLocale();
        const parts = [formatMessage(labels.summary, { rows: yLabels.length, columns: xLabels.length, min: format(Math.min(...values)), max: format(Math.max(...values)) }, locale)];
        const empty = xLabels.length * yLabels.length - values.length;

        if (empty > 0) parts.push(formatMessage(labels.emptyCount, { count: empty }, locale));
        parts.push(scale.type === 'diverging' ? formatMessage(labels.diverging, { steps: scale.steps, center: format(scale.center) }, locale) : formatMessage(labels.sequential, { steps: scale.steps }, locale));

        return parts.join(', ');
    });

    /******************** Interaction ********************/

    onPointerOver(event: PointerEvent) {
        const element = this.cellElement(event.target);

        if (!element) return;
        const key = element.getAttribute('data-p-cell');

        if (key === this.hoveredKey()) return;
        this.hoveredKey.set(key);
        this.positionTooltip(element);
    }

    onPointerLeave() {
        this.hoveredKey.set(null);
        if (this.focused()) this.positionTooltip(this.focusedElement());
    }

    onFocusIn(event: FocusEvent) {
        const element = this.cellElement(event.target);

        if (!element) return;
        const [row, col] = (element.getAttribute('data-p-cell') ?? '0-0').split('-').map(Number);

        this.focusPosition.set({ row, col });
        this.focused.set(true);
        this.tooltipDismissed.set(false);
        if (!this.hoveredKey()) this.positionTooltip(element);
    }

    onFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;

        if (next && this.svgViewChild()?.nativeElement.contains(next)) return;
        this.focused.set(false);
    }

    onClick(event: MouseEvent) {
        const element = this.cellElement(event.target);

        if (!element) return;
        const cell = this.cellByKey(element.getAttribute('data-p-cell') ?? '');

        if (!cell) return;
        this.focusPosition.set({ row: cell.y, col: cell.x });
        this.cellClick.emit({ originalEvent: event, cell: this.publicCell(cell) });
    }

    onKeyDown(event: KeyboardEvent) {
        if (!this.cellElement(event.target)) return;
        const { xLabels, yLabels } = this.matrix();
        const current = this.activePosition();

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            const cell = this.rows()[current.row]?.[current.col];

            if (cell) this.cellClick.emit({ originalEvent: event, cell: this.publicCell(cell) });

            return;
        }

        if (event.key === 'Escape') {
            if (this.tooltipDismissed() || !this.tooltipCell()) return;
            event.preventDefault();
            this.hoveredKey.set(null);
            this.tooltipDismissed.set(true);

            return;
        }

        const target = heatmapGridMove(event, current, yLabels.length, xLabels.length, () => true, this.rtl());

        if (!target) return;
        event.preventDefault();
        this.hoveredKey.set(null);
        this.focusPosition.set(target);
        this.tooltipDismissed.set(false);
        const element = this.svgViewChild()?.nativeElement.querySelector<SVGGElement>(`[data-p-cell="${target.row}-${target.col}"]`);

        element?.focus();
        if (element) this.positionTooltip(element);
    }

    /******************** Internals ********************/

    private cellByKey(key: string): HeatmapRenderedCell | null {
        const [row, col] = key.split('-').map(Number);

        return this.rows()[row]?.[col] ?? null;
    }

    private publicCell(cell: HeatmapRenderedCell): HeatmapCell {
        const { x, y, xLabel, yLabel, value, formattedValue, level } = cell;

        return { x, y, xLabel, yLabel, value, formattedValue, level };
    }

    private cellElement(target: EventTarget | null): Element | null {
        const element = target as Element | null;

        return element && typeof element.closest === 'function' ? element.closest('[data-p-cell]') : null;
    }

    private focusedElement(): Element | null {
        const { row, col } = this.activePosition();

        return this.svgViewChild()?.nativeElement.querySelector(`[data-p-cell="${row}-${col}"]`) ?? null;
    }

    /** Places the tooltip above a cell, measured only while the user interacts. */
    private positionTooltip(element: Element | null) {
        if (!element || !this.tooltip() || !isPlatformBrowser(this.platformId)) return;
        const hostRect = (this.el.nativeElement as HTMLElement).getBoundingClientRect();
        const rect = element.getBoundingClientRect();

        this.tooltipPosition.set({ left: Math.round(rect.left - hostRect.left + rect.width / 2), top: Math.round(rect.top - hostRect.top) });
    }

    /** Measures the width available to the grid, so that the cells fill it and the labels keep their size. */
    private observeBody() {
        const body = this.bodyViewChild()?.nativeElement;
        const Observer = this.document.defaultView?.ResizeObserver;

        if (!body) return;
        const measure = () => {
            const width = Math.floor(body.clientWidth);

            if (width > 0 && width !== this.measuredWidth()) this.measuredWidth.set(width);
        };

        measure();
        if (!Observer) return;
        const observer = new Observer(measure);

        observer.observe(body);
        this.injector.get(DestroyRef).onDestroy(() => observer.disconnect());
    }
}

@NgModule({
    imports: [Heatmap, SharedModule],
    exports: [Heatmap, SharedModule]
})
export class HeatmapModule {}
