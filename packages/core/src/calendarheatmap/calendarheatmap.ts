import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, DestroyRef, ElementRef, inject, input, LOCALE_ID, NgModule, output, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { DateAdapter, injectDateNames } from '@exhaustive-ui/core/date';
import { createHeatmapScale, heatmapGridMove, heatmapLegend, heatmapLevel, heatmapLevelColor, heatmapNumberFormat, heatmapSteps, heatmapTextWidth, optionalNumber } from '@exhaustive-ui/core/heatmap';
import type {
    CalendarHeatmapDateInput,
    CalendarHeatmapDatum,
    CalendarHeatmapDay,
    CalendarHeatmapDayClickEvent,
    CalendarHeatmapDayLabels,
    CalendarHeatmapLabels,
    CalendarHeatmapPassThrough,
    CalendarHeatmapTooltipTemplateContext
} from '@exhaustive-ui/core/types/calendarheatmap';
import type { HeatmapLevelColor } from '@exhaustive-ui/core/types/heatmap';
import { uuid } from '@exhaustive-ui/utils';
import { CalendarHeatmapStyle } from './style/calendarheatmapstyle';

/**
 * Default texts of CalendarHeatmap. `{name}` placeholders are replaced by the values, and ICU plural messages choose the form for the count.
 * @group Constants
 */
export const CALENDARHEATMAP_DEFAULT_LABELS: CalendarHeatmapLabels = {
    day: '{date}: {value}',
    empty: 'no data',
    summary: '{count, plural, one {# day} other {# days}} from {start} to {end}',
    active: '{count} with data, total {total}',
    highest: 'highest {value} on {date}',
    scale: '{steps, plural, one {# color level} other {# color levels}}, darker for higher values',
    less: 'Less',
    more: 'More'
};

const DEFAULT_DATE_FORMAT: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

/** Font size of the labels in pixels, used to lay them out without measuring them. */
const FONT_SIZE = 12;

/** Height of the row of the month labels. */
const MONTH_HEIGHT = 20;

/** Space between the day labels and the squares. */
const AXIS_GAP = 6;

/** Smallest square, under which the calendar scrolls horizontally. */
const MIN_CELL = 8;

/** Width drawn on the server and before the first measure. */
const DEFAULT_WIDTH = 760;

const DAY = 86400000;

const positiveNumber = (fallback: number) => (value: unknown) => {
    const number = optionalNumber(value);

    return number !== undefined && number >= 0 ? number : fallback;
};

/** A local day at midnight, or null for an invalid date. ISO `YYYY-MM-DD` strings are read as local days, not UTC. */
export function toLocalDay(value: Date | string | number | null | undefined): Date | null {
    if (value == null || value === '') return null;
    let date: Date;

    if (typeof value === 'string') {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());

        date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(value);
    } else {
        date = new Date(value);
    }

    return Number.isNaN(date.getTime()) ? null : new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The day as `YYYY-MM-DD`. */
export function dayKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function addDays(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Whole days between two local days, safe across daylight saving changes. */
function daysBetween(from: Date, to: Date): number {
    return Math.round((Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / DAY);
}

interface CalendarHeatmapRenderedDay extends CalendarHeatmapDay {
    name: string;
    color: HeatmapLevelColor;
}

/**
 * CalendarHeatmap shows a value per day over a year or a range of dates, in columns of weeks, with a color scale drawn in SVG.
 * @group Components
 */
@Component({
    selector: 'p-calendar-heatmap, p-calendarheatmap',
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
                [attr.aria-rowcount]="7"
                [attr.aria-colcount]="calendar().weeks + 1"
                (keydown)="onKeyDown($event)"
                (click)="onClick($event)"
                (pointerover)="onPointerOver($event)"
                (pointerleave)="onPointerLeave()"
                (focusin)="onFocusIn($event)"
                (focusout)="onFocusOut($event)"
                [pBind]="ptm('svg')"
            >
                @if (showMonthLabels()) {
                    <g aria-hidden="true">
                        @for (month of monthLabels(); track month.key) {
                            <text [class]="cx('monthLabel')" [attr.x]="month.x" [attr.y]="monthLabelY" [attr.text-anchor]="rtl() ? 'end' : 'start'" dominant-baseline="central" fill="currentColor" [pBind]="ptm('monthLabel')">{{ month.label }}</text>
                        }
                    </g>
                }
                @for (row of rows(); track $index; let r = $index) {
                    <g role="row" [attr.aria-rowindex]="r + 1" [class]="cx('row')" [pBind]="ptm('row')">
                        <text
                            role="rowheader"
                            aria-colindex="1"
                            [class]="cx('dayLabel')"
                            [attr.x]="layout().dayLabelX"
                            [attr.y]="layout().y(r) + layout().cell / 2"
                            [attr.text-anchor]="rtl() ? 'start' : 'end'"
                            dominant-baseline="central"
                            fill="currentColor"
                            [attr.opacity]="dayLabelVisible(r) ? null : 0"
                            [pBind]="ptm('dayLabel')"
                        >
                            {{ dayNames()[r] }}
                        </text>
                        @for (day of row; track day.key) {
                            <g
                                role="gridcell"
                                [class]="cx('day', { day })"
                                [attr.aria-colindex]="day.week + 2"
                                [attr.aria-label]="day.name"
                                [attr.tabindex]="day.key === activeKey() ? 0 : -1"
                                [attr.data-p-day]="day.key"
                                [attr.data-p-tone]="day.value === null ? null : day.color.tone"
                                [attr.data-p-empty]="day.value === null ? true : null"
                                [style.--p-heatmap-intensity]="day.color.intensity"
                                [pBind]="ptm('day')"
                            >
                                <rect
                                    [class]="cx('dayRect')"
                                    [attr.x]="layout().x(day.week)"
                                    [attr.y]="layout().y(day.row)"
                                    [attr.width]="layout().cell"
                                    [attr.height]="layout().cell"
                                    fill="currentColor"
                                    [attr.fill-opacity]="day.value === null ? 0.06 : 0.15 + 0.85 * day.color.position"
                                    [style.fill]="day.color.color ?? null"
                                    [pBind]="ptm('dayRect')"
                                />
                            </g>
                        }
                    </g>
                }
            </svg>
        </div>
        @if (tooltipDay(); as day) {
            <div [class]="cx('tooltip')" aria-hidden="true" [style.left.px]="tooltipPosition().left" [style.top.px]="tooltipPosition().top" [pBind]="ptm('tooltip')">
                @if (tooltipTemplate()) {
                    <ng-container *ngTemplateOutlet="tooltipTemplate()!; context: { $implicit: day, day: day }" />
                } @else {
                    {{ day.name }}
                }
            </div>
        }
        @if (legend()) {
            <div [class]="cx('legend')" aria-hidden="true" [pBind]="ptm('legend')">
                <span [class]="cx('legendLabel')" [pBind]="ptm('legendLabel')">{{ mergedLabels().less }}</span>
                @for (item of legendItems(); track item.level) {
                    <span [class]="cx('legendSwatch')" [style.--p-heatmap-intensity]="item.intensity" [style.background]="item.color ?? null" [pBind]="ptm('legendSwatch')"></span>
                }
                <span [class]="cx('legendLabel')" [pBind]="ptm('legendLabel')">{{ mergedLabels().more }}</span>
            </div>
        }
        <span [id]="summaryId" class="p-hidden-accessible" [pBind]="ptm('summary')">{{ summaryText() }}</span>
    `,
    providers: [CalendarHeatmapStyle, { provide: PARENT_INSTANCE, useExisting: CalendarHeatmap }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')"
    },
    hostDirectives: [Bind]
})
export class CalendarHeatmap extends BaseComponent<CalendarHeatmapPassThrough> {
    componentName = 'CalendarHeatmap';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(CalendarHeatmapStyle);

    private readonly appLocale = inject(LOCALE_ID);

    private readonly dateAdapter = inject(DateAdapter);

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
     * Values of the days, `{ date, value }`. Dates are `Date` objects, ISO 8601 texts (`YYYY-MM-DD` is a day of the display zone), timestamps or values of the
     * DateAdapter; each one falls on its calendar day in the display zone of the DateAdapter, and values on the same day are added up.
     * @defaultValue []
     * @group Props
     */
    readonly data = input<ReadonlyArray<CalendarHeatmapDatum> | null | undefined>([]);
    /**
     * Year to show, from January 1 to December 31. Without `year`, `start` and `end`, the calendar shows the 52 weeks up to today.
     * @group Props
     */
    readonly year = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * First day of a custom range. Defaults to 364 days before `end`.
     * @group Props
     */
    readonly start = input<CalendarHeatmapDateInput | null | undefined>();
    /**
     * Last day of a custom range. Defaults to today, or 364 days after `start`.
     * @group Props
     */
    readonly end = input<CalendarHeatmapDateInput | null | undefined>();
    /**
     * First day of the week, from 0 for Sunday to 6 for Saturday. Defaults to the `firstDayOfWeek` of the translation when the application set it, otherwise
     * to the first day of the week of the locale.
     * @group Props
     */
    readonly firstDayOfWeek = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Number of color levels.
     * @defaultValue 5
     * @group Props
     */
    readonly steps = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Custom colors of the levels, from the lowest values to the highest, any CSS colors. They set the number of levels and replace the design tokens.
     * @group Props
     */
    readonly colors = input<ReadonlyArray<string> | null | undefined>();
    /**
     * Lowest value of the scale. Defaults to 0, or the smallest value when it is negative.
     * @group Props
     */
    readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Highest value of the scale. Defaults to the largest value.
     * @group Props
     */
    readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
    /**
     * Largest size of the squares, in pixels. They shrink to fit the available width, down to 8 pixels, then the calendar scrolls.
     * @defaultValue 14
     * @group Props
     */
    readonly cellSize = input<number, unknown>(14, { transform: positiveNumber(14) });
    /**
     * Space between the squares, in pixels.
     * @defaultValue 3
     * @group Props
     */
    readonly cellGap = input<number, unknown>(3, { transform: positiveNumber(3) });
    /**
     * Whether the months are labeled above the weeks they start in.
     * @defaultValue true
     * @group Props
     */
    readonly showMonthLabels = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Days of the week that show their label: every other day, all of them or none. Every row keeps its label for screen readers.
     * @defaultValue 'alternate'
     * @group Props
     */
    readonly dayLabels = input<CalendarHeatmapDayLabels>('alternate');
    /**
     * Whether hovering or focusing a day shows its date and value in a tooltip.
     * @defaultValue true
     * @group Props
     */
    readonly tooltip = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the color scale is shown below the calendar, from less to more.
     * @defaultValue true
     * @group Props
     */
    readonly legend = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Formats the values of the tooltip, the accessible names and the summary, for example to add a unit. Defaults to the locale's number format.
     * @group Props
     */
    readonly valueFormatter = input<((value: number) => string) | undefined>();
    /**
     * Format of the dates of the tooltip, the accessible names and the summary, as `Intl.DateTimeFormat` options.
     * @defaultValue { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
     * @group Props
     */
    readonly dateFormat = input<Intl.DateTimeFormatOptions | undefined>();
    /**
     * Locale of the dates, the numbers and the names of the months and days. Defaults to the locale of the configuration, then the application's
     * `LOCALE_ID`. Names set by the translation win over the names of the locale.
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
     * Texts of the component. They win over the `calendarHeatmap` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<CalendarHeatmapLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a day is clicked, or activated with Enter or Space.
     * @param {CalendarHeatmapDayClickEvent} event - Custom day click event.
     * @group Emits
     */
    readonly dayClick = output<CalendarHeatmapDayClickEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of the tooltip.
     * @param {CalendarHeatmapTooltipTemplateContext} context - tooltip context.
     * @group Templates
     */
    readonly tooltipTemplate = contentChild<TemplateRef<CalendarHeatmapTooltipTemplateContext>>('tooltip', { descendants: false });

    readonly bodyViewChild = viewChild<ElementRef<HTMLDivElement>>('body');

    readonly svgViewChild = viewChild<ElementRef<SVGSVGElement>>('svg');

    /******************** State ********************/

    readonly summaryId = uuid('pn_id_') + '_summary';

    readonly monthLabelY = MONTH_HEIGHT / 2;

    /** Whether the page is right to left, read in the browser: the weeks then run from right to left. */
    readonly rtl = signal(false);

    /** Width available to the calendar, measured in the browser. */
    readonly measuredWidth = signal<number | null>(null);

    /** Day that has the roving tabindex, null for the default one. */
    readonly focusKey = signal<string | null>(null);

    readonly hoveredKey = signal<string | null>(null);

    readonly focused = signal(false);

    /** Whether Escape hid the tooltip of the focused day. */
    readonly tooltipDismissed = signal(false);

    readonly tooltipPosition = signal({ left: 0, top: 0 });

    /**
     * The texts in use: the `labels` input, then the `calendarHeatmap` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<CalendarHeatmapLabels>('calendarHeatmap', CALENDARHEATMAP_DEFAULT_LABELS, this.labels);

    /** Locale of the plural forms of the texts: the `locale` input, then the locale of the configuration, then `LOCALE_ID`. */
    private readonly textLocale = injectLocale(this.locale);

    /** Names of the months and days and first day of the week: from the translation when the application set them, otherwise from the locale. */
    private readonly dateNames = injectDateNames(this.locale);

    readonly weekStart = computed(() => {
        const value = this.firstDayOfWeek() ?? Number(this.dateNames().firstDayOfWeek ?? 0);

        return Number.isInteger(value) && value >= 0 && value <= 6 ? value : 0;
    });

    /** Short day names, in the order of the rows. */
    readonly dayNames = computed(() => {
        const names = this.dateNames().dayNamesShort;
        const start = this.weekStart();

        return Array.from({ length: 7 }, (_, i) => names[(start + i) % 7] ?? '');
    });

    private readonly monthNames = computed<string[]>(() => this.dateNames().monthNamesShort);

    /** First and last day shown, as days of the display zone. */
    readonly range = computed(() => {
        const year = this.year();
        let start = this.toDay(this.start());
        let end = this.toDay(this.end());

        if (!start && !end && year !== undefined) {
            start = new Date(year, 0, 1);
            end = new Date(year, 11, 31);
        }

        if (!end) end = start ? addDays(start, 364) : this.toDay(this.dateAdapter.now())!;
        if (!start) start = addDays(end, -364);
        if (start > end) [start, end] = [end, start];

        return { start, end };
    });

    /** Values by day, added up. */
    readonly valuesByDay = computed(() => {
        const map = new Map<string, number>();

        for (const item of this.data() ?? []) {
            const date = this.toDay(item?.date);
            const value = item?.value == null || (item.value as unknown) === '' ? NaN : Number(item.value);

            if (!date || !Number.isFinite(value)) continue;
            const key = dayKey(date);

            map.set(key, (map.get(key) ?? 0) + value);
        }

        return map;
    });

    /** Days of the range with their week and row. */
    readonly calendar = computed(() => {
        const { start, end } = this.range();
        const weekStart = this.weekStart();
        const offset = (start.getDay() - weekStart + 7) % 7;
        const count = daysBetween(start, end) + 1;
        const values = this.valuesByDay();
        const adapter = this.dateAdapter;
        const days: { date: Date; dateValue: unknown; key: string; week: number; row: number; value: number | null }[] = [];

        for (let i = 0; i < count; i++) {
            const date = addDays(start, i);
            const key = dayKey(date);
            const index = offset + i;

            days.push({ date, dateValue: adapter.serialize(adapter.fromWallClockDate(date)), key, week: Math.floor(index / 7), row: index % 7, value: values.has(key) ? values.get(key)! : null });
        }

        return { days, offset, weeks: Math.ceil((offset + count) / 7) };
    });

    readonly levelCount = computed(() => heatmapSteps('sequential', this.steps(), this.colors()));

    readonly colorScale = computed(() => {
        const values: number[] = [];

        for (const day of this.calendar().days) if (day.value !== null) values.push(day.value);

        return createHeatmapScale(values, { type: 'sequential', steps: this.levelCount(), min: this.min(), max: this.max(), includeZero: true });
    });

    readonly legendItems = computed(() => heatmapLegend(this.colorScale(), this.colors()));

    private readonly numberFormat = computed(() => heatmapNumberFormat(this.locale() || this.appLocale));

    readonly format = computed<(value: number) => string>(() => {
        const formatter = this.valueFormatter();
        const numberFormat = this.numberFormat();

        return formatter ?? ((value: number) => numberFormat.format(value));
    });

    readonly formatDate = computed<(date: Date) => string>(() => {
        // the heatmap draws Gregorian days, so the dates stay Gregorian for locales such as fa-IR or ar-SA
        const options: Intl.DateTimeFormatOptions = { calendar: 'gregory', ...(this.dateFormat() ?? DEFAULT_DATE_FORMAT) };
        let format: Intl.DateTimeFormat;

        try {
            format = new Intl.DateTimeFormat(this.locale() || this.appLocale, options);
        } catch {
            format = new Intl.DateTimeFormat('en-US', options);
        }

        return (date: Date) => format.format(date);
    });

    /** Rendered days by row, each row sorted by week. */
    readonly rows = computed<CalendarHeatmapRenderedDay[][]>(() => {
        const scale = this.colorScale();
        const colors = this.colors();
        const format = this.format();
        const formatDate = this.formatDate();
        const labels = this.mergedLabels();
        const rows: CalendarHeatmapRenderedDay[][] = Array.from({ length: 7 }, () => []);

        for (const day of this.calendar().days) {
            const level = heatmapLevel(day.value, scale);
            const formattedValue = day.value === null ? labels.empty : format(day.value);
            const formattedDate = formatDate(day.date);

            rows[day.row].push({
                ...day,
                formattedValue,
                formattedDate,
                level,
                color: heatmapLevelColor(level, scale, colors),
                name: formatMessage(labels.day, { date: formattedDate, value: formattedValue }, this.textLocale())
            });
        }

        return rows;
    });

    readonly layout = computed(() => {
        const weeks = this.calendar().weeks;
        const width = this.measuredWidth() ?? DEFAULT_WIDTH;
        const gap = this.cellGap();
        const rtl = this.rtl();
        const dayLabelWidth = this.dayLabels() === 'none' ? 0 : Math.max(...this.dayNames().map((name) => heatmapTextWidth(name, FONT_SIZE))) + AXIS_GAP;
        const cell = Math.max(MIN_CELL, Math.min(this.cellSize(), Math.floor(((width - dayLabelWidth) / weeks - gap) * 10) / 10));
        const pitch = cell + gap;
        const svgWidth = Math.ceil(dayLabelWidth + weeks * pitch);
        const top = this.showMonthLabels() ? MONTH_HEIGHT : 0;

        return {
            width: svgWidth,
            height: Math.ceil(top + 7 * pitch),
            cell,
            pitch,
            dayLabelX: rtl ? svgWidth - dayLabelWidth + AXIS_GAP / 2 : dayLabelWidth - AXIS_GAP / 2,
            x: (week: number) => (rtl ? svgWidth - dayLabelWidth - (week + 1) * pitch + gap / 2 : dayLabelWidth + week * pitch + gap / 2),
            y: (row: number) => top + row * pitch + gap / 2
        };
    });

    /** Month names above the week of their first day, skipped when they would overlap the previous one. */
    readonly monthLabels = computed(() => {
        const { days } = this.calendar();
        const names = this.monthNames();
        const layout = this.layout();
        const minWeeks = Math.ceil((Math.max(...names.map((name) => heatmapTextWidth(name, FONT_SIZE))) + 4) / layout.pitch);
        const labels: { key: string; label: string; x: number; week: number }[] = [];

        for (const day of days) {
            if (day.date.getDate() !== 1 && day !== days[0]) continue;
            // A month that starts at the very end of a week is labeled on the next column, where it has most of its days.
            const week = day.row > 3 && day !== days[0] ? day.week + 1 : day.week;
            const previous = labels[labels.length - 1];

            if (previous && week - previous.week < minWeeks) {
                if (previous.key === dayKey(days[0].date)) labels.pop();
                else continue;
            }

            const x = this.rtl() ? layout.x(week) + layout.cell : layout.x(week);

            labels.push({ key: day.key, label: names[day.date.getMonth()] ?? '', x, week });
        }

        return labels.filter((label) => label.week < this.calendar().weeks);
    });

    /** The focusable day: the chosen one, or the last day of the range. */
    readonly activeKey = computed(() => {
        const key = this.focusKey();
        const days = this.calendar().days;

        if (key && days.some((day) => day.key === key)) return key;

        return days.length ? days[days.length - 1].key : null;
    });

    readonly tooltipDay = computed<CalendarHeatmapRenderedDay | null>(() => {
        if (!this.tooltip()) return null;
        const hovered = this.hoveredKey();

        if (hovered) return this.dayByKey(hovered);
        if (!this.focused() || this.tooltipDismissed()) return null;
        const active = this.activeKey();

        return active ? this.dayByKey(active) : null;
    });

    readonly summaryText = computed(() => {
        const labels = this.mergedLabels();
        const locale = this.textLocale();
        const { start, end } = this.range();
        const { days } = this.calendar();
        const format = this.format();
        const formatDate = this.formatDate();
        const parts = [formatMessage(labels.summary, { count: days.length, start: formatDate(start), end: formatDate(end) }, locale)];
        let count = 0;
        let total = 0;
        let highest: { value: number; date: Date } | null = null;

        for (const day of days) {
            if (day.value === null) continue;
            count++;
            total += day.value;
            if (!highest || day.value > highest.value) highest = { value: day.value, date: day.date };
        }

        parts.push(formatMessage(labels.active, { count, total: format(total) }, locale));
        if (highest) parts.push(formatMessage(labels.highest, { value: format(highest.value), date: formatDate(highest.date) }, locale));
        parts.push(formatMessage(labels.scale, { steps: this.colorScale().steps }, locale));

        return parts.join(', ');
    });

    dayLabelVisible(row: number): boolean {
        const mode = this.dayLabels();

        return mode === 'all' || (mode !== 'none' && row % 2 === 1);
    }

    /******************** Interaction ********************/

    onPointerOver(event: PointerEvent) {
        const element = this.dayElement(event.target);

        if (!element) return;
        const key = element.getAttribute('data-p-day');

        if (key === this.hoveredKey()) return;
        this.hoveredKey.set(key);
        this.positionTooltip(element);
    }

    onPointerLeave() {
        this.hoveredKey.set(null);
        if (this.focused()) this.positionTooltip(this.elementOf(this.activeKey()));
    }

    onFocusIn(event: FocusEvent) {
        const element = this.dayElement(event.target);

        if (!element) return;
        this.focusKey.set(element.getAttribute('data-p-day'));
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
        const element = this.dayElement(event.target);
        const day = element ? this.dayByKey(element.getAttribute('data-p-day') ?? '') : null;

        if (!day) return;
        this.focusKey.set(day.key);
        this.dayClick.emit({ originalEvent: event, day: this.publicDay(day) });
    }

    onKeyDown(event: KeyboardEvent) {
        if (!this.dayElement(event.target)) return;
        const current = this.activeKey() ? this.dayByKey(this.activeKey()!) : null;

        if (!current) return;

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.dayClick.emit({ originalEvent: event, day: this.publicDay(current) });

            return;
        }

        if (event.key === 'Escape') {
            if (this.tooltipDismissed() || !this.tooltipDay()) return;
            event.preventDefault();
            this.hoveredKey.set(null);
            this.tooltipDismissed.set(true);

            return;
        }

        let target: string | null = null;

        if (event.key === 'PageUp' || event.key === 'PageDown') {
            const step = event.key === 'PageDown' ? 1 : -1;
            const date = current.date;
            const months = event.shiftKey ? 12 * step : step;
            const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
            const moved = new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
            const { start, end } = this.range();

            target = dayKey(moved < start ? start : moved > end ? end : moved);
        } else {
            const grid = this.rows();
            const has = (row: number, week: number) => !!this.dayAt(grid, row, week);
            const position = heatmapGridMove(event, { row: current.row, col: current.week }, 7, this.calendar().weeks, has, this.rtl(), 'column');

            if (!position) return;
            target = this.dayAt(grid, position.row, position.col)?.key ?? null;
        }

        event.preventDefault();
        if (!target) return;
        this.hoveredKey.set(null);
        this.focusKey.set(target);
        this.tooltipDismissed.set(false);
        const element = this.elementOf(target);

        (element as SVGGElement | null)?.focus();
        this.positionTooltip(element);
    }

    /******************** Internals ********************/

    private dayAt(grid: CalendarHeatmapRenderedDay[][], row: number, week: number): CalendarHeatmapRenderedDay | null {
        const days = grid[row];

        if (!days?.length) return null;
        const index = week - days[0].week;

        return days[index]?.week === week ? days[index] : null;
    }

    private dayByKey(key: string): CalendarHeatmapRenderedDay | null {
        const { start } = this.range();
        const date = toLocalDay(key);

        if (!date) return null;
        const index = this.calendar().offset + daysBetween(start, date);

        return this.dayAt(this.rows(), index % 7, Math.floor(index / 7));
    }

    private publicDay(day: CalendarHeatmapRenderedDay): CalendarHeatmapDay {
        const { date, dateValue, key, value, formattedValue, formattedDate, level, week, row } = day;

        return { date, dateValue, key, value, formattedValue, formattedDate, level, week, row };
    }

    /**
     * A day of the display zone at midnight, as a `Date` whose local fields show it, or null for an invalid date. Reads the values through the DateAdapter,
     * and other texts as `new Date` does.
     */
    private toDay(value: unknown): Date | null {
        const adapter = this.dateAdapter;
        const read = adapter.deserialize(value) ?? (typeof value === 'string' && value.trim() ? adapter.deserialize(new Date(value)) : null);

        if (!read) return null;
        const wall = adapter.toWallClockDate(read);

        return new Date(wall.getFullYear(), wall.getMonth(), wall.getDate());
    }

    private dayElement(target: EventTarget | null): Element | null {
        const element = target as Element | null;

        return element && typeof element.closest === 'function' ? element.closest('[data-p-day]') : null;
    }

    private elementOf(key: string | null): Element | null {
        return key ? (this.svgViewChild()?.nativeElement.querySelector(`[data-p-day="${key}"]`) ?? null) : null;
    }

    /** Places the tooltip above a day, measured only while the user interacts. */
    private positionTooltip(element: Element | null) {
        if (!element || !this.tooltip() || !isPlatformBrowser(this.platformId)) return;
        const hostRect = (this.el.nativeElement as HTMLElement).getBoundingClientRect();
        const rect = element.getBoundingClientRect();

        this.tooltipPosition.set({ left: Math.round(rect.left - hostRect.left + rect.width / 2), top: Math.round(rect.top - hostRect.top) });
    }

    /** Measures the width available to the calendar, so that the squares shrink to fit it. */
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
    imports: [CalendarHeatmap, SharedModule],
    exports: [CalendarHeatmap, SharedModule]
})
export class CalendarHeatmapModule {}
