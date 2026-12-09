import { NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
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
import { getFocusableElements, uuid } from '@exhaustive-ui/utils';
import { OverlayOptions, SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { DateAdapter, injectDateNames } from '@exhaustive-ui/core/date';
import { BaseInput } from '@exhaustive-ui/core/baseinput';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectLabels, injectTranslation } from '@exhaustive-ui/core/config';
import { CalendarIcon, TimesIcon } from '@exhaustive-ui/core/icons';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Overlay } from '@exhaustive-ui/core/overlay';
import type {
    DateRange,
    DateRangePickerLabels,
    DateRangePickerPassThrough,
    DateRangePickerPresetOption,
    DateRangePickerPresetSelectEvent,
    DateRangePickerPresetTemplateContext,
    DateRangePickerSelectEvent,
    DateRangePreset,
    DateRangePresetKey
} from '@exhaustive-ui/core/types/daterangepicker';
import { DatePicker, DatePickerDates, dateRangeFrom, datePresetOptions, provideWallClockDateAdapter } from '@exhaustive-ui/core/datepicker';
import { DATE_RANGE_DEFAULT_PRESETS, dateRangeEquals, dateRangeFormatDate, dateRangeFormatTime, DateRangePickerNames, dateRangeParseDate, dateRangeParseTime, dateRangeSplit, dateRangeStartOfDay } from './daterangepicker.utils';
import { DateRangePickerStyle } from './style/daterangepickerstyle';

export const DATERANGEPICKER_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => DateRangePicker),
    multi: true
};

/**
 * Default texts of DateRangePicker.
 * @group Constants
 */
export const DATERANGEPICKER_DEFAULT_LABELS: DateRangePickerLabels = {
    inputLabel: 'Date range',
    chooseRangeLabel: 'Choose a date range',
    presetsLabel: 'Presets',
    clearLabel: 'Clear',
    custom: 'Custom range',
    today: 'Today',
    yesterday: 'Yesterday',
    last7Days: 'Last 7 days',
    last30Days: 'Last 30 days',
    last90Days: 'Last 90 days',
    thisWeek: 'This week',
    lastWeek: 'Last week',
    thisMonth: 'This month',
    lastMonth: 'Last month',
    thisYear: 'This year',
    lastYear: 'Last year',
    monthToDate: 'Month to date',
    yearToDate: 'Year to date',
    rangeSelectedMessage: 'Selected range: {0} to {1}',
    presetSelectedMessage: '{2}: {0} to {1}',
    startSelectedMessage: 'Start date {0} selected, choose the end date',
    clearedMessage: 'Date range cleared'
};

const CUSTOM_KEY = 'custom';

const format = (text: string, ...values: string[]) => values.reduce<string>((acc, value, index) => acc.split(`{${index}}`).join(value), text);

const toTabindex = (value: unknown): number | undefined => {
    if (value === null || value === undefined || value === '') return undefined;
    const number = numberAttribute(value, NaN);
    return isNaN(number) ? undefined : number;
};

/**
 * DateRangePicker selects a range of dates: two months side by side, a list of presets such as Today, Last 7 days or Last month next to them, and an input where the range can be typed. The value is a `[start, end]` pair of dates.
 * @deprecated since 22.15.0, use DatePicker with selectionMode="range" and presets; removed in 23.
 * @group Components
 */
@Component({
    selector: 'p-date-range-picker, p-daterangepicker',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, InputText, DatePicker, Overlay, CalendarIcon, TimesIcon],
    template: `
        @if (!inline()) {
            <input
                #input
                pInputText
                type="text"
                role="combobox"
                aria-autocomplete="none"
                aria-haspopup="dialog"
                autocomplete="off"
                [class]="cx('pcInputText')"
                [attr.id]="inputId()"
                [attr.name]="name()"
                [attr.placeholder]="placeholder()"
                [attr.tabindex]="tabindex()"
                [attr.size]="$inputSize()"
                [attr.aria-label]="inputAriaLabel()"
                [attr.aria-labelledby]="ariaLabelledBy()"
                [attr.aria-describedby]="ariaDescribedBy()"
                [attr.aria-required]="required() || undefined"
                [attr.aria-invalid]="$invalid() || undefined"
                [attr.aria-expanded]="overlayVisible()"
                [attr.aria-controls]="overlayVisible() ? panelId : null"
                [value]="displayText()"
                [disabled]="$disabled()"
                [readOnly]="readonlyInput()"
                [pSize]="size()"
                [variant]="$variant()"
                [invalid]="$invalid()"
                [fluid]="hasFluid"
                [pInputTextPT]="ptm('pcInputText')"
                [pInputTextUnstyled]="unstyled()"
                (input)="onInput($event)"
                (keydown)="onInputKeydown($event)"
                (click)="onInputClick()"
            />
            @if (showClear() && hasValue() && !$disabled()) {
                <button type="button" [class]="cx('clearButton')" [attr.aria-label]="labelOf('clearLabel')" (click)="clear($event)" [pBind]="ptm('clearButton')">
                    <svg data-p-icon="times" aria-hidden="true" />
                </button>
            }
            @if (showIcon()) {
                <button
                    #dropdown
                    type="button"
                    [class]="cx('dropdown')"
                    aria-haspopup="dialog"
                    [attr.aria-label]="labelOf('chooseRangeLabel')"
                    [attr.aria-expanded]="overlayVisible()"
                    [attr.aria-controls]="overlayVisible() ? panelId : null"
                    [disabled]="$disabled()"
                    (click)="onDropdownClick($event)"
                    [pBind]="ptm('dropdown')"
                >
                    @if (dropdownIconTemplate()) {
                        <ng-container *ngTemplateOutlet="dropdownIconTemplate()!" />
                    } @else {
                        <svg data-p-icon="calendar" aria-hidden="true" [pBind]="ptm('dropdownIcon')" />
                    }
                </button>
            }
            <p-overlay
                [hostAttrSelector]="$attrSelector"
                [visible]="overlayVisible()"
                (visibleChange)="onOverlayVisibleChange($event)"
                (onBeforeEnter)="onOverlayBeforeEnter()"
                [options]="$overlayOptions()"
                [target]="'@parent'"
                [appendTo]="appendTo()"
                [unstyled]="unstyled()"
                [pt]="ptm('pcOverlay')"
            >
                <ng-template #content>
                    <ng-container *ngTemplateOutlet="panelTemplate" />
                </ng-template>
            </p-overlay>
        } @else {
            <ng-container *ngTemplateOutlet="panelTemplate" />
        }
        <ng-template #panelTemplate>
            <div
                #panel
                [attr.id]="panelId"
                [class]="cn(cx('panel'), panelStyleClass())"
                [attr.role]="inline() ? 'group' : 'dialog'"
                [attr.aria-modal]="inline() ? null : 'true'"
                [attr.aria-label]="labelOf('chooseRangeLabel')"
                (keydown)="onPanelKeydown($event)"
                (focusout)="onPanelFocusOut($event)"
                [pBind]="ptm('panel')"
            >
                @if (headerTemplate()) {
                    <div [class]="cx('header')">
                        <ng-container *ngTemplateOutlet="headerTemplate()!" />
                    </div>
                }
                <div [class]="cx('content')">
                    @if (presetOptions().length) {
                        <div [class]="cx('presets')" [pBind]="ptm('presets')">
                            <ul
                                #presetList
                                role="listbox"
                                [class]="cx('presetList')"
                                [attr.id]="panelId + '_presets'"
                                [attr.aria-label]="labelOf('presetsLabel')"
                                [attr.aria-activedescendant]="presetListFocused() && focusedPresetIndex() > -1 ? presetId(focusedPresetIndex()) : null"
                                [attr.aria-disabled]="$disabled() || undefined"
                                [attr.tabindex]="$disabled() ? -1 : 0"
                                (focus)="onPresetListFocus()"
                                (blur)="onPresetListBlur()"
                                (keydown)="onPresetListKeydown($event)"
                                [pBind]="ptm('presetList')"
                            >
                                @for (preset of presetOptions(); track preset.key; let i = $index) {
                                    <li
                                        role="option"
                                        [attr.id]="presetId(i)"
                                        [class]="cx('preset', { preset, active: preset.key === activePresetKey(), focused: presetListFocused() && i === focusedPresetIndex() })"
                                        [attr.aria-selected]="preset.key === activePresetKey()"
                                        [attr.aria-disabled]="preset.disabled || $disabled() || undefined"
                                        [attr.data-p-active]="preset.key === activePresetKey()"
                                        [attr.data-p-focused]="presetListFocused() && i === focusedPresetIndex()"
                                        [attr.data-p-disabled]="preset.disabled"
                                        [attr.data-key]="preset.key"
                                        (click)="onPresetClick($event, preset, i)"
                                        (mousedown)="$event.preventDefault()"
                                        [pBind]="ptm('preset')"
                                    >
                                        @if (presetTemplate()) {
                                            <ng-container *ngTemplateOutlet="presetTemplate()!; context: { $implicit: preset, active: preset.key === activePresetKey(), focused: presetListFocused() && i === focusedPresetIndex() }" />
                                        } @else {
                                            {{ preset.label }}
                                        }
                                    </li>
                                }
                            </ul>
                        </div>
                    }
                    <div #calendars [class]="cx('calendars')" [pBind]="ptm('calendars')">
                        <p-datepicker
                            inline
                            selectionMode="range"
                            [numberOfMonths]="numberOfMonths()"
                            [minDate]="$minDate()"
                            [maxDate]="$maxDate()"
                            [disabledDates]="$disabledDates()"
                            [disabledDays]="disabledDays()"
                            [firstDayOfWeek]="$firstDayOfWeek()"
                            [locale]="locale()"
                            [showWeek]="showWeek()"
                            [showOtherMonths]="false"
                            [showTime]="showTime()"
                            [hourFormat]="hourFormat()"
                            [disabled]="$disabled()"
                            [class]="cx('pcDatePicker')"
                            [pt]="ptm('pcDatePicker')"
                            [unstyled]="unstyled()"
                        />
                    </div>
                </div>
                @if (footerTemplate()) {
                    <div [class]="cx('footer')">
                        <ng-container *ngTemplateOutlet="footerTemplate()!" />
                    </div>
                }
            </div>
        </ng-template>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [DATERANGEPICKER_VALUE_ACCESSOR, DateRangePickerStyle, { provide: PARENT_INSTANCE, useExisting: DateRangePicker }],
    // The calendars work on the wall clock dates of the display zone, which this component reads and writes through the DateAdapter
    viewProviders: [provideWallClockDateAdapter()],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[attr.data-p-invalid]': '$invalid()',
        '(focusin)': 'onFocusIn($event)',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class DateRangePicker extends BaseInput<DateRangePickerPassThrough> {
    componentName = 'DateRangePicker';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(DateRangePickerStyle);

    /** Reads the values of the model and of the date inputs, and writes the picked ranges, through the DateAdapter of the application. */
    readonly dates = new DatePickerDates(inject(DateAdapter, { skipSelf: true }));

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // The calendars are created with the panel: they are given the range and report the clicked dates.
        effect(() => {
            const datePicker = this.datePickerViewChild();
            if (!datePicker) return;
            untracked(() => {
                datePicker.registerOnChange((value: (Date | null)[] | null) => this.onCalendarChange(value));
                this.syncCalendar(this.draft());
            });
        });
    }

    /******************** Inputs ********************/

    /**
     * Presets listed next to the calendars: keys of built-in presets and custom presets with a label and a range. An empty array hides the list.
     * @defaultValue ['today', 'last7Days', 'thisWeek', 'thisMonth', 'lastMonth', 'thisYear']
     * @group Props
     */
    readonly presets = input<(DateRangePresetKey | DateRangePreset)[] | null | undefined>();
    /**
     * Whether the list ends with a custom range item, active when the range matches no preset, that moves the focus to the calendars.
     * @defaultValue true
     * @group Props
     */
    readonly showCustomPreset = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Number of months displayed side by side; a single month is displayed on screens narrower than 768px.
     * @defaultValue 2
     * @group Props
     */
    readonly numberOfMonths = input<number, unknown>(2, { transform: numberAttribute });
    /**
     * The first day that can be selected: a `Date`, an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter.
     * @group Props
     */
    readonly minDate = input<Date | string | unknown | null | undefined>();
    /**
     * The last day that can be selected: a `Date`, an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter.
     * @group Props
     */
    readonly maxDate = input<Date | string | unknown | null | undefined>();
    /**
     * Days that cannot be selected. Each one is a `Date`, an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter.
     * @group Props
     */
    readonly disabledDates = input<(Date | string | unknown)[] | undefined>();
    /**
     * Days of the week that cannot be selected, 0 for Sunday to 6 for Saturday.
     * @group Props
     */
    readonly disabledDays = input<number[] | undefined>();
    /**
     * First day of the week, 0 for Sunday to 6 for Saturday. Defaults to the `firstDayOfWeek` of the translation when the application sets it, otherwise
     * to the first day of the week of the locale; the week presets follow it.
     * @group Props
     */
    readonly firstDayOfWeek = input<number | undefined, unknown>(undefined, { transform: toTabindex });
    /**
     * Locale of the names of the months and the days and of the first day of the week, when the translation does not set them. Defaults to the
     * locale of the application.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Format of the dates in the input, with the DatePicker tokens such as `dd/mm/yy`. Defaults to the `dateFormat` of the locale.
     * @group Props
     */
    readonly dateFormat = input<string | undefined>();
    /**
     * Text between the two dates in the input. Typing an en dash, an em dash, a hyphen between spaces or `to` also works.
     * @defaultValue ' – '
     * @group Props
     */
    readonly rangeSeparator = input<string>(' – ');
    /**
     * Whether the calendars have a time picker; the input then shows the times as well.
     * @defaultValue false
     * @group Props
     */
    readonly showTime = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Format of the hours, `12` or `24`.
     * @defaultValue '24'
     * @group Props
     */
    readonly hourFormat = input<'12' | '24', string | number>('24', { transform: (value: string | number) => (String(value) === '12' ? '12' : '24') });
    /**
     * Whether the calendars show the week numbers.
     * @defaultValue false
     * @group Props
     */
    readonly showWeek = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Displays the presets and the calendars without an input and an overlay.
     * @defaultValue false
     * @group Props
     */
    readonly inline = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the button that opens the panel is displayed.
     * @defaultValue true
     * @group Props
     */
    readonly showIcon = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a button that clears the range is displayed when there is one.
     * @defaultValue false
     * @group Props
     */
    readonly showClear = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the panel opens when the input is clicked.
     * @defaultValue true
     * @group Props
     */
    readonly showOnClick = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the panel closes once a range is selected. It stays open with the time picker, so that the times can be changed.
     * @defaultValue true
     * @group Props
     */
    readonly hideOnRangeSelect = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When present, the range cannot be typed, only picked.
     * @defaultValue false
     * @group Props
     */
    readonly readonlyInput = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Placeholder of the input.
     * @group Props
     */
    readonly placeholder = input<string | undefined>();
    /**
     * Identifier of the input, for a label element.
     * @group Props
     */
    readonly inputId = input<string | undefined>();
    /**
     * Index of the input in the tab order.
     * @group Props
     */
    readonly tabindex = input<number | undefined, unknown>(undefined, { transform: toTabindex });
    /**
     * Accessible name of the input.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the input.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Identifiers of the elements that describe the input, such as an error message.
     * @group Props
     */
    readonly ariaDescribedBy = input<string | undefined>();
    /**
     * Target element to attach the panel to, `'body'` or `'self'`.
     * @group Props
     */
    readonly appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * Options of the overlay of the panel.
     * @group Props
     */
    readonly overlayOptions = input<OverlayOptions | undefined>();
    /**
     * Style class of the panel.
     * @group Props
     */
    readonly panelStyleClass = input<string | undefined>();
    /**
     * Texts of the component, merged with the `dateRangePicker` section of the translation, the `datePresets` section and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<DateRangePickerLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a range is selected: a preset, a second date in the calendars or a typed range.
     * @param {DateRangePickerSelectEvent} event - Custom select event.
     * @group Emits
     */
    readonly onRangeSelect = output<DateRangePickerSelectEvent>();
    /**
     * Callback to invoke when a preset of the list is picked, the custom range item included.
     * @param {DateRangePickerPresetSelectEvent} event - Custom preset select event.
     * @group Emits
     */
    readonly onPresetSelect = output<DateRangePickerPresetSelectEvent>();
    /**
     * Callback to invoke when the range is cleared.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onClear = output<Event | undefined>();
    /**
     * Callback to invoke when the panel opens.
     * @group Emits
     */
    readonly onShow = output<void>();
    /**
     * Callback to invoke when the panel closes.
     * @group Emits
     */
    readonly onHide = output<void>();
    /**
     * Callback to invoke when the component receives the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onFocus = output<FocusEvent>();
    /**
     * Callback to invoke when the component loses the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onBlur = output<FocusEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of a preset.
     * @param {DateRangePickerPresetTemplateContext} context - preset context.
     * @group Templates
     */
    readonly presetTemplate = contentChild<TemplateRef<DateRangePickerPresetTemplateContext>>('preset', { descendants: false });
    /**
     * Custom content of the top of the panel.
     * @group Templates
     */
    readonly headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Custom content of the bottom of the panel.
     * @group Templates
     */
    readonly footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * Custom icon of the button that opens the panel.
     * @group Templates
     */
    readonly dropdownIconTemplate = contentChild<TemplateRef<void>>('dropdownicon', { descendants: false });

    readonly inputViewChild = viewChild<ElementRef<HTMLInputElement>>('input');

    readonly dropdownViewChild = viewChild<ElementRef<HTMLButtonElement>>('dropdown');

    readonly panelViewChild = viewChild<ElementRef<HTMLDivElement>>('panel');

    readonly presetListViewChild = viewChild<ElementRef<HTMLUListElement>>('presetList');

    readonly calendarsViewChild = viewChild<ElementRef<HTMLDivElement>>('calendars');

    readonly datePickerViewChild = viewChild(DatePicker);

    /******************** State ********************/

    readonly panelId = uuid('pn_id_') + '_panel';

    /**
     * The selected range, null when there is none.
     * @group Props
     */
    readonly range = signal<DateRange | null>(null);

    /** The range shown by the calendars, the start alone while the end is being picked. */
    readonly draft = signal<(Date | null)[] | null>(null);

    readonly overlayVisible = signal(false);

    readonly focused = signal(false);

    readonly presetListFocused = signal(false);

    readonly focusedPresetIndex = signal(-1);

    readonly announcement = signal('');

    /** Text typed in the input, null when the input shows the selected range. */
    readonly typedText = signal<string | null>(null);

    /** The current day, read again each time the panel opens, for the relative presets. */
    readonly today = signal(this.dates.now());

    /** Names of the months and the days and first day of the week: from the translation when the application sets them, from the locale otherwise. */
    readonly dateNames = injectDateNames(() => this.locale());

    /** The minDate input as a wall clock date of the display zone. */
    readonly $minDate = computed(() => this.dates.read(this.minDate()));

    /** The maxDate input as a wall clock date of the display zone. */
    readonly $maxDate = computed(() => this.dates.read(this.maxDate()));

    /** The disabledDates input as wall clock dates of the display zone. */
    readonly $disabledDates = computed<Date[] | undefined>(() => {
        const dates = this.disabledDates();
        return dates ? (dates.map((date) => this.dates.read(date)).filter((date) => !!date) as Date[]) : undefined;
    });

    private readonly translation = injectTranslation();

    /** The labels input over the `dateRangePicker` section of the translation, without defaults. */
    private readonly ownLabels = injectLabels('dateRangePicker', {} as Partial<DateRangePickerLabels>, this.labels);

    /** The labels input, then the `dateRangePicker` section of the translation, then the `datePresets` section shared with DatePicker, then the English defaults. */
    readonly mergedLabels = computed<DateRangePickerLabels>(() => {
        const presets = Object.fromEntries(Object.entries(this.translation()?.datePresets ?? {}).filter(([, value]) => typeof value === 'string' && value)) as Partial<DateRangePickerLabels>;
        return { ...DATERANGEPICKER_DEFAULT_LABELS, ...presets, ...this.ownLabels() };
    });

    readonly names = computed<DateRangePickerNames>(() => {
        const { dayNames, dayNamesShort, monthNames, monthNamesShort } = this.dateNames();
        return { dayNames, dayNamesShort, monthNames, monthNamesShort };
    });

    readonly $dateFormat = computed(() => {
        this.translation();
        return this.dateFormat() || this.config.getTranslation('dateFormat') || 'mm/dd/yy';
    });

    readonly $firstDayOfWeek = computed<number>(() => {
        const value = this.firstDayOfWeek() ?? this.dateNames().firstDayOfWeek;
        return Number.isInteger(Number(value)) ? ((Number(value) % 7) + 7) % 7 : 0;
    });

    readonly $overlayOptions = computed<OverlayOptions>(() => ({ ...(this.overlayOptions() ?? {}), hideOnEscape: false }));

    /**
     * The presets of the list, with their ranges computed for the current day.
     * @group Props
     */
    readonly presetOptions = computed<DateRangePickerPresetOption[]>(() => {
        const presets = this.presets() ?? DATE_RANGE_DEFAULT_PRESETS;
        if (!presets.length) return [];
        const labels = this.mergedLabels();
        const options: DateRangePickerPresetOption[] = datePresetOptions(presets, {
            labels,
            today: this.today(),
            firstDayOfWeek: this.$firstDayOfWeek(),
            minDate: this.$minDate(),
            maxDate: this.$maxDate(),
            readDate: (value) => this.dates.read(value)
        });
        if (options.length && this.showCustomPreset()) {
            options.push({ key: CUSTOM_KEY, label: labels.custom, range: null, disabled: false, custom: true });
        }
        return options;
    });

    /**
     * Key of the preset that matches the selected range, `custom` when none matches, null without a range.
     * @group Props
     */
    readonly activePresetKey = computed<string | null>(() => {
        const range = this.range();
        if (!range) return null;
        const options = this.presetOptions();
        const match = options.find((option) => !option.custom && !option.disabled && dateRangeEquals(option.range, range));
        return match ? match.key : options.some((option) => option.custom) ? CUSTOM_KEY : null;
    });

    readonly hasValue = computed(() => !!this.range());

    /** Text of the input. */
    readonly displayText = computed(() => this.typedText() ?? this.formatRange(this.range()));

    /** Width of the input in characters: enough for a range written with the date format, unless inputSize is set. */
    readonly $inputSize = computed(() => {
        const size = this.inputSize();
        if (size) return size;
        const sample = new Date(2000, 8, 28, 23, 59);
        return this.formatRange([sample, sample]).length + 2;
    });

    readonly inputAriaLabel = computed(() => this.ariaLabel() || (this.ariaLabelledBy() || this.inputId() ? undefined : this.labelOf('inputLabel')));

    readonly dataP = computed(() =>
        this.cn({
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            focus: this.focused(),
            filled: this.hasValue(),
            fluid: this.hasFluid,
            inline: this.inline(),
            [this.size() as string]: !!this.size()
        })
    );

    /******************** Public methods ********************/

    /**
     * Opens the panel.
     * @param focusPanel - whether the focus moves to the presets, or to the calendars without presets.
     * @group Method
     */
    show(focusPanel = false) {
        if (this.inline() || this.$disabled()) return;
        if (!this.overlayVisible()) {
            this.focusOnEnter = focusPanel;
            this.today.set(this.dates.now());
            this.draft.set(this.range() ? [...this.range()!] : null);
            this.focusedPresetIndex.set(this.initialPresetIndex());
            this.overlayVisible.set(true);
            this.onShow.emit();
        } else if (focusPanel) {
            this.focusPanel();
        }
    }

    /**
     * Closes the panel.
     * @param focusInput - whether the focus goes back to the input.
     * @group Method
     */
    hide(focusInput = false) {
        if (!this.overlayVisible()) return;
        this.overlayVisible.set(false);
        this.presetListFocused.set(false);
        this.draft.set(this.range());
        this.onHide.emit();
        if (focusInput) {
            this.inputViewChild()?.nativeElement.focus();
        }
    }

    /**
     * Moves the focus to the input, or to the presets when the component is inline.
     * @group Method
     */
    focus() {
        if (this.inline()) this.focusPanel();
        else this.inputViewChild()?.nativeElement.focus();
    }

    /**
     * Clears the range.
     * @group Method
     */
    clear(event?: Event) {
        this.typedText.set(null);
        this.draft.set(null);
        this.syncCalendar(null);
        if (this.range()) {
            this.updateValue(null);
            this.announce(this.labelOf('clearedMessage'));
        }
        this.onClear.emit(event);
        this.inputViewChild()?.nativeElement.focus();
    }

    /**
     * Selects a preset of the list by its key.
     * @group Method
     */
    selectPreset(key: string, event?: Event) {
        const index = this.presetOptions().findIndex((option) => option.key === key);
        if (index > -1) this.pickPreset(this.presetOptions()[index], index, event);
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof DateRangePickerLabels): string {
        return this.mergedLabels()[key];
    }

    presetId(index: number) {
        return `${this.panelId}_preset_${index}`;
    }

    /** Text of a range in the input. */
    formatRange(range: readonly (Date | null)[] | null | undefined): string {
        if (!range || !range[0]) return '';
        const start = this.formatDateTime(range[0]);
        return range[1] ? start + this.rangeSeparator() + this.formatDateTime(range[1]) : start;
    }

    /** Parses the text of a range; null when it is not a complete, selectable range. */
    parseRange(text: string): DateRange | null {
        const parts = dateRangeSplit(text, this.rangeSeparator());
        if (parts.length !== 2) return null;
        const start = this.parseDateTime(parts[0]);
        const end = this.parseDateTime(parts[1]);
        if (!start || !end || start.getTime() > end.getTime()) return null;
        return this.isSelectable(start) && this.isSelectable(end) ? [start, end] : null;
    }

    /******************** Event handlers ********************/

    onFocusIn(event: FocusEvent) {
        if (!this.focused()) {
            this.focused.set(true);
            this.onFocus.emit(event);
        }
    }

    onFocusOut(event: FocusEvent) {
        this.leave(event);
    }

    onPanelFocusOut(event: FocusEvent) {
        // A panel appended to the body is outside of the host
        if (!(this.el.nativeElement as HTMLElement).contains(event.target as Node)) {
            this.leave(event);
        }
    }

    onInputClick() {
        if (this.showOnClick()) this.show(false);
    }

    onDropdownClick(event: Event) {
        if (this.overlayVisible()) {
            this.hide(true);
        } else {
            this.show(true);
        }
        event.preventDefault();
    }

    onOverlayBeforeEnter() {
        // The content is laid out from here: the focus can move into it
        if (this.focusOnEnter) {
            this.focusOnEnter = false;
            this.focusPanel();
        }
    }

    onOverlayVisibleChange(visible: boolean) {
        // The overlay closes itself on an outside click and on a resize
        if (!visible) this.hide(false);
    }

    onInput(event: Event) {
        const text = (event.target as HTMLInputElement).value;
        this.typedText.set(text);
        if (!text.trim()) {
            this.draft.set(null);
            this.syncCalendar(null);
            if (this.range()) this.updateValue(null);
            return;
        }
        const range = this.parseRange(text);
        if (range && !dateRangeEquals(range, this.range())) {
            this.draft.set(range);
            this.syncCalendar(range);
            this.updateValue(range);
            this.onRangeSelect.emit({ originalEvent: event, value: this.dates.writeValue(range), source: 'input', preset: this.presetOf(range) });
        }
    }

    onInputKeydown(event: KeyboardEvent) {
        switch (event.key) {
            case 'ArrowDown':
                this.show(true);
                event.preventDefault();
                break;
            case 'Escape':
                if (this.overlayVisible()) {
                    this.hide(true);
                    event.preventDefault();
                }
                break;
            case 'Enter':
                this.typedText.set(null);
                if (this.overlayVisible()) {
                    this.hide(true);
                    event.preventDefault();
                }
                break;
        }
    }

    onPanelKeydown(event: KeyboardEvent) {
        if (this.inline()) return;
        if (event.key === 'Escape') {
            this.hide(true);
            event.preventDefault();
            event.stopPropagation();
        } else if (event.key === 'Tab' && !event.defaultPrevented) {
            this.trapFocus(event);
        }
    }

    onPresetListFocus() {
        this.presetListFocused.set(true);
        if (this.focusedPresetIndex() < 0) this.focusedPresetIndex.set(this.initialPresetIndex());
    }

    onPresetListBlur() {
        this.presetListFocused.set(false);
    }

    onPresetListKeydown(event: KeyboardEvent) {
        if (this.$disabled()) return;
        const options = this.presetOptions();
        const current = this.focusedPresetIndex();
        const move = (from: number, step: number) => {
            for (let index = from + step; index >= 0 && index < options.length; index += step) {
                if (!options[index].disabled) return index;
            }
            return -1;
        };
        let next = -1;
        switch (event.key) {
            case 'ArrowDown':
                next = move(current, 1);
                break;
            case 'ArrowUp':
                next = move(current, -1);
                break;
            case 'Home':
                next = move(-1, 1);
                break;
            case 'End':
                next = move(options.length, -1);
                break;
            case 'Enter':
            case ' ':
                if (current > -1) this.pickPreset(options[current], current, event);
                event.preventDefault();
                return;
            default:
                return;
        }
        if (next > -1) {
            this.focusedPresetIndex.set(next);
            this.scrollPresetIntoView(next);
        }
        event.preventDefault();
    }

    onPresetClick(event: MouseEvent, preset: DateRangePickerPresetOption, index: number) {
        this.presetListViewChild()?.nativeElement.focus();
        this.pickPreset(preset, index, event);
    }

    onCalendarChange(value: (Date | null)[] | null) {
        const start = value?.[0] ?? null;
        const end = value?.[1] ?? null;
        this.draft.set(value ? [start, end] : null);
        this.typedText.set(null);
        if (start && end) {
            const range: DateRange = [start, end];
            this.updateValue(range);
            this.announce(format(this.labelOf('rangeSelectedMessage'), this.speak(start), this.speak(end)));
            this.onRangeSelect.emit({ value: this.dates.writeValue(range), source: 'calendar', preset: this.presetOf(range) });
            if (this.hideOnRangeSelect() && !this.showTime()) {
                this.hide(true);
            }
        } else if (start) {
            this.announce(format(this.labelOf('startSelectedMessage'), this.speak(start)));
        }
    }

    /******************** Forms ********************/

    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        // the range holds wall clock dates of the display zone, read from the values of the model by the DateAdapter
        const range = dateRangeFrom(value, (date) => this.dates.read(date));
        this.range.set(range);
        this.typedText.set(null);
        this.draft.set(range);
        this.syncCalendar(range);
        setModelValue(range);
    }

    /******************** Internals ********************/

    private focusOnEnter = false;

    private leave(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        const host = this.el.nativeElement as HTMLElement;
        const panel = this.panelViewChild()?.nativeElement;
        if (next && (host.contains(next) || panel?.contains(next))) return;
        if (!this.focused()) return;
        this.focused.set(false);
        this.typedText.set(null);
        if (next) this.hide(false);
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    private pickPreset(preset: DateRangePickerPresetOption, index: number, event?: Event) {
        if (preset.disabled || this.$disabled()) return;
        this.focusedPresetIndex.set(index);
        this.onPresetSelect.emit({ originalEvent: event, preset });
        if (preset.custom || !preset.range) {
            this.focusCalendar();
            return;
        }
        const range: DateRange = [new Date(preset.range[0]), new Date(preset.range[1])];
        if (this.showTime()) range[1].setHours(23, 59, 0, 0);
        this.typedText.set(null);
        this.draft.set(range);
        this.syncCalendar(range);
        this.updateValue(range);
        this.announce(format(this.labelOf('presetSelectedMessage'), this.speak(range[0]), this.speak(range[1]), preset.label));
        this.onRangeSelect.emit({ originalEvent: event, value: this.dates.writeValue(range), source: 'preset', preset });
        if (this.hideOnRangeSelect()) this.hide(true);
    }

    private updateValue(range: DateRange | null) {
        this.range.set(range);
        const modelValue = range ? this.dates.writeValue(range) : null;
        this.writeModelValue(modelValue);
        this.onModelChange(modelValue);
    }

    private presetOf(range: DateRange): DateRangePickerPresetOption | undefined {
        return this.presetOptions().find((option) => !option.custom && !option.disabled && dateRangeEquals(option.range, range));
    }

    private initialPresetIndex(): number {
        const options = this.presetOptions();
        const active = untracked(() => this.activePresetKey());
        const index = options.findIndex((option) => option.key === active);
        return index > -1 ? index : options.findIndex((option) => !option.disabled);
    }

    /** Gives the calendars a range and shows its months: the end on the last month, unless the start would leave the view. */
    private syncCalendar(range: readonly (Date | null)[] | null) {
        const datePicker = untracked(() => this.datePickerViewChild());
        if (!datePicker) return;
        datePicker.writeValue(range && range[0] ? [range[0], range[1] ?? null] : null);
        const start = range?.[0];
        if (start) {
            const end = range?.[1] ?? start;
            const months = Math.max(
                1,
                untracked(() => datePicker.months()?.length ?? this.numberOfMonths())
            );
            const startIndex = start.getFullYear() * 12 + start.getMonth();
            const first = Math.max(startIndex, end.getFullYear() * 12 + end.getMonth() - (months - 1));
            const month = first % 12;
            const year = Math.floor(first / 12);
            datePicker.currentMonth.set(month);
            datePicker.currentYear.set(year);
            datePicker.createMonths(month, year);
        }
        afterNextRender(
            () => {
                datePicker.preventFocus.set(true);
                datePicker.initFocusableCell();
            },
            { injector: this.injector }
        );
    }

    private focusPanel() {
        const list = this.presetListViewChild()?.nativeElement;
        if (list && !this.$disabled()) list.focus();
        else this.focusCalendar();
    }

    private focusCalendar() {
        const calendars = this.calendarsViewChild()?.nativeElement;
        const cell = calendars?.querySelector<HTMLElement>('.p-datepicker-day[tabindex="0"]') ?? calendars?.querySelector<HTMLElement>('.p-datepicker-day:not(.p-disabled)');
        cell?.focus();
    }

    private scrollPresetIntoView(index: number) {
        const element = this.document.getElementById(this.presetId(index));
        element?.scrollIntoView?.({ block: 'nearest' });
    }

    private trapFocus(event: KeyboardEvent) {
        const panel = this.panelViewChild()?.nativeElement;
        if (!panel) return;
        const elements = (getFocusableElements(panel) as HTMLElement[]).filter((element) => element.offsetParent !== null || element === this.document.activeElement);
        if (!elements.length) return;
        const first = elements[0];
        const last = elements[elements.length - 1];
        const active = this.document.activeElement as HTMLElement | null;
        if (event.shiftKey && (active === first || !panel.contains(active))) {
            last.focus();
            event.preventDefault();
        } else if (!event.shiftKey && active === last) {
            first.focus();
            event.preventDefault();
        }
    }

    private isSelectable(date: Date): boolean {
        const day = dateRangeStartOfDay(date).getTime();
        const min = this.$minDate();
        const max = this.$maxDate();
        if (min && day < dateRangeStartOfDay(min).getTime()) return false;
        if (max && day > dateRangeStartOfDay(max).getTime()) return false;
        if (this.disabledDays()?.includes(date.getDay())) return false;
        return !this.$disabledDates()?.some((disabled) => dateRangeStartOfDay(disabled).getTime() === day);
    }

    private formatDateTime(date: Date): string {
        const text = dateRangeFormatDate(date, this.$dateFormat(), this.names());
        return this.showTime() ? `${text} ${dateRangeFormatTime(date, this.hourFormat())}` : text;
    }

    private parseDateTime(text: string): Date | null {
        if (!this.showTime()) return dateRangeParseDate(text, this.$dateFormat(), this.names());
        const tokens = text.trim().split(/\s+/);
        const meridiem = this.hourFormat() === '12' && /^[AaPp][Mm]$/.test(tokens[tokens.length - 1] ?? '') ? tokens.pop() : undefined;
        const timeText = tokens.length > 1 ? tokens.pop()! : undefined;
        const date = dateRangeParseDate(tokens.join(' '), this.$dateFormat(), this.names());
        if (!date) return null;
        if (timeText) {
            const time = dateRangeParseTime(meridiem ? `${timeText} ${meridiem}` : timeText, this.hourFormat());
            if (!time) return null;
            date.setHours(time.hours, time.minutes, time.seconds);
        }
        return date;
    }

    /** A date as read by screen readers, such as `Wednesday, 2 December 2026`. */
    private speak(date: Date): string {
        return dateRangeFormatDate(date, 'DD, d MM yy', this.names());
    }

    private announce(message: string) {
        // A repeated message is changed slightly so that screen readers read it again.
        this.announcement.set(message === this.announcement() ? message + ' ' : message);
    }
}

/**
 * @deprecated since 22.15.0, use DatePicker with selectionMode="range" and presets; removed in 23.
 */
@NgModule({
    imports: [DateRangePicker, SharedModule],
    exports: [DateRangePicker, SharedModule]
})
export class DateRangePickerModule {}
