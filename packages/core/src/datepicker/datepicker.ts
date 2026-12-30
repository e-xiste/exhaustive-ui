import { CommonModule } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    forwardRef,
    inject,
    InjectionToken,
    input,
    linkedSignal,
    NgModule,
    NgZone,
    numberAttribute,
    signal,
    TemplateRef,
    untracked,
    ViewEncapsulation,
    viewChild,
    contentChild,
    contentChildren,
    output
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { MotionEvent, MotionOptions } from '@exhaustive-ui/motion';
import { absolutePosition, addClass, addStyle, appendChild, find, findSingle, getFocusableElements, getIndex, getOuterWidth, hasClass, isDate, isNotEmpty, isTouchDevice, relativePosition, setAttribute, uuid } from '@exhaustive-ui/utils';
import { DatePresetsTranslation, OverlayService, PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { AutoFocus } from '@exhaustive-ui/core/autofocus';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { DateAdapter, injectDateNames } from '@exhaustive-ui/core/date';
import { BaseInput } from '@exhaustive-ui/core/baseinput';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Button } from '@exhaustive-ui/core/button';
import { blockBodyScroll, ConnectedOverlayScrollHandler, unblockBodyScroll } from '@exhaustive-ui/core/dom';
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, TimesIcon } from '@exhaustive-ui/core/icons';
import { iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { MotionModule } from '@exhaustive-ui/core/motion';
import { Ripple } from '@exhaustive-ui/core/ripple';
import { Nullable, VoidListener } from '@exhaustive-ui/core/ts-helpers';
import type { IconValue } from '@exhaustive-ui/core/types/icon';
import {
    DatePickerButtonBarTemplateContext,
    DatePickerDateTemplateContext,
    DatePickerDecadeTemplateContext,
    DatePickerDisabledDateTemplateContext,
    DatePickerInputIconTemplateContext,
    DatePickerMonthChangeEvent,
    DatePickerPassThrough,
    DatePickerPresetOption,
    DatePickerPresetSelectEvent,
    DatePickerPresetTemplateContext,
    DatePickerResponsiveOptions,
    DatePickerTypeView,
    DatePickerYearChangeEvent,
    DateRange,
    DateRangePreset,
    DateRangePresetKey,
    Month,
    NavigationState
} from '@exhaustive-ui/core/types/datepicker';
import { ZIndexUtils, logicalArrowKey } from '@exhaustive-ui/core/utils';
import { Subscription } from 'rxjs';
import { DatePickerDates } from './datepicker.dates';
import { DATE_PRESETS_DEFAULT_TRANSLATION, dateRangeEquals, datePresetOptions, dateRangeSplit } from './datepicker.presets';
import { DatePickerStyle } from './style/datepickerstyle';

export const DATEPICKER_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => DatePicker),
    multi: true
};

const DATEPICKER_INSTANCE = new InjectionToken<DatePicker>('DATEPICKER_INSTANCE');

/**
 * DatePicker is a form component to work with dates.
 * @group Components
 */
@Component({
    selector: 'p-date-picker, p-datePicker, p-datepicker',
    imports: [CommonModule, Button, Ripple, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, ChevronDownIcon, TimesIcon, CalendarIcon, SvgIcon, AutoFocus, InputText, SharedModule, BindModule, MotionModule],
    hostDirectives: [Bind],
    template: `
        @if (!inline()) {
            <input
                #inputfield
                pInputText
                data-p-maskable
                [pSize]="size()"
                [attr.size]="inputSize()"
                type="text"
                role="combobox"
                [attr.id]="inputId()"
                [attr.name]="name()"
                [attr.aria-required]="required()"
                aria-autocomplete="none"
                aria-haspopup="dialog"
                [attr.aria-expanded]="overlayVisible() ?? false"
                [attr.aria-controls]="overlayVisible() ? panelId : null"
                [attr.aria-labelledby]="ariaLabelledBy()"
                [attr.aria-label]="ariaLabel()"
                [attr.aria-describedby]="ariaDescribedBy()"
                [value]="inputFieldValue()"
                (focus)="onInputFocus($event)"
                (keydown)="onInputKeydown($event)"
                (click)="onInputClick()"
                (blur)="onInputBlur($event)"
                [attr.required]="required() ? '' : undefined"
                [attr.readonly]="readonlyInput() ? '' : undefined"
                [attr.disabled]="$disabled() ? '' : undefined"
                (input)="onUserInput($event)"
                [ngStyle]="inputStyle()"
                [class]="cn(cx('pcInputText'), inputStyleClass())"
                [attr.placeholder]="placeholder()"
                [attr.tabindex]="tabindex()"
                [attr.inputmode]="touchUI() ? 'off' : null"
                autocomplete="off"
                [pAutoFocus]="autofocus()"
                [variant]="$variant()"
                [fluid]="hasFluid"
                [invalid]="$invalid()"
                [pt]="ptm('pcInputText')"
                [unstyled]="unstyled()"
            />
            @if (showClear() && !$disabled() && inputfieldViewChild()?.nativeElement?.value) {
                @if (!clearIconTemplate() && !_clearIconTemplate()) {
                    <svg data-p-icon="times" [class]="cx('clearIcon')" [pBind]="ptm('inputIcon')" (click)="clear()" />
                }
                @if (clearIconTemplate() || _clearIconTemplate()) {
                    <span [class]="cx('clearIcon')" [pBind]="ptm('inputIcon')" (click)="clear()">
                        <ng-template *ngTemplateOutlet="clearIconTemplate() || _clearIconTemplate()"></ng-template>
                    </span>
                }
            }
            @if (showIcon() && iconDisplay() === 'button') {
                <button
                    type="button"
                    [attr.aria-label]="iconButtonAriaLabel"
                    aria-haspopup="dialog"
                    [attr.aria-expanded]="overlayVisible() ?? false"
                    [attr.aria-controls]="overlayVisible() ? panelId : null"
                    (click)="onButtonClick($event, inputfield)"
                    [class]="cx('dropdown')"
                    [disabled]="$disabled()"
                    tabindex="0"
                    [pBind]="ptm('dropdown')"
                >
                    @if (icon()) {
                        @if (iconData(icon()); as data) {
                            <svg pIcon [icon]="data" [pBind]="ptm('dropdownIcon')"></svg>
                        } @else {
                            <span [ngClass]="icon()" [pBind]="ptm('dropdownIcon')"></span>
                        }
                    }
                    @if (!icon()) {
                        @if (!triggerIconTemplate() && !_triggerIconTemplate()) {
                            <svg data-p-icon="calendar" [pBind]="ptm('dropdownIcon')" />
                        }
                        <ng-template *ngTemplateOutlet="triggerIconTemplate() || _triggerIconTemplate()"></ng-template>
                    }
                </button>
            }
            @if (iconDisplay() === 'input' && showIcon()) {
                <span [class]="cx('inputIconContainer')" [pBind]="ptm('inputIconContainer')">
                    @if (!inputIconTemplate() && !_inputIconTemplate()) {
                        @if (iconData(icon()); as data) {
                            <svg pIcon [icon]="data" (click)="onButtonClick($event)" [class]="cx('inputIcon')" [pBind]="ptm('inputIcon')"></svg>
                        } @else if (icon()) {
                            <span (click)="onButtonClick($event)" [class]="cn(cx('inputIcon'), icon())" [pBind]="ptm('inputIcon')"></span>
                        } @else {
                            <svg data-p-icon="calendar" (click)="onButtonClick($event)" [class]="cx('inputIcon')" [pBind]="ptm('inputIcon')" />
                        }
                    }

                    <ng-container *ngTemplateOutlet="inputIconTemplate() || _inputIconTemplate(); context: { clickCallBack: onButtonClick.bind(this) }"></ng-container>
                </span>
            }
        }
        @if (inline() || overlayVisible() || overlay()) {
            <p-motion [visible]="inline() || overlayVisible()" name="p-anchored-overlay" [appear]="!inline()" [options]="computedMotionOptions()" (onBeforeEnter)="onOverlayBeforeEnter($event)" (onAfterLeave)="onOverlayAfterLeave($event)">
                <div
                    #contentWrapper
                    [attr.id]="panelId"
                    [attr.data-p-responsive]="responsiveOptions() ? attributeSelector : null"
                    [ngStyle]="panelStyle()"
                    [class]="cn(cx('panel'), panelStyleClass())"
                    [attr.aria-label]="getTranslation('chooseDate')"
                    [attr.role]="inline() ? null : 'dialog'"
                    [attr.aria-modal]="inline() ? null : 'true'"
                    (click)="onOverlayClick($event)"
                    [pBind]="ptm('panel')"
                >
                    <ng-content select="p-header"></ng-content>
                    <ng-container *ngTemplateOutlet="headerTemplate() || _headerTemplate()"></ng-container>
                    @if ($presetsActive()) {
                        <div [class]="cx('content')" [pBind]="ptm('content')">
                            <div [class]="cx('presets')" [pBind]="ptm('presets')">
                                <ul
                                    #presetList
                                    role="listbox"
                                    [class]="cx('presetList')"
                                    [attr.id]="panelId + '_presets'"
                                    [attr.aria-label]="presetLabel('presetsLabel')"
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
                                                <ng-container *ngTemplateOutlet="presetTemplate()!; context: { $implicit: preset, active: preset.key === activePresetKey(), focused: presetListFocused() && i === focusedPresetIndex() }"></ng-container>
                                            } @else {
                                                {{ preset.label }}
                                            }
                                        </li>
                                    }
                                </ul>
                            </div>
                            <div [class]="cx('main')" [pBind]="ptm('main')">
                                <ng-container *ngTemplateOutlet="calendarBody"></ng-container>
                            </div>
                        </div>
                    } @else {
                        <ng-container *ngTemplateOutlet="calendarBody"></ng-container>
                    }
                    <ng-content select="p-footer"></ng-content>
                    <ng-container *ngTemplateOutlet="footerTemplate() || _footerTemplate()"></ng-container>
                </div>
            </p-motion>
        }
        @if ($presetsActive()) {
            <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ presetAnnouncement() }}</span>
        }
        <ng-template #calendarBody>
            @if (!timeOnly()) {
                <div [class]="cx('calendarContainer')" [pBind]="ptm('calendarContainer')">
                    @for (month of months(); track $index; let i = $index) {
                        <div [class]="cx('calendar')" [pBind]="ptm('calendar')">
                            <div [class]="cx('header')" [pBind]="ptm('header')">
                                <p-button
                                    rounded
                                    variant="text"
                                    severity="secondary"
                                    (keydown)="onContainerButtonKeydown($event)"
                                    [styleClass]="cx('pcPrevButton')"
                                    (onClick)="onPrevButtonClick($event)"
                                    [ngStyle]="{ visibility: i === 0 ? 'visible' : 'hidden' }"
                                    type="button"
                                    [ariaLabel]="prevIconAriaLabel"
                                    [pt]="ptm('pcPrevButton')"
                                    [attr.data-pc-group-section]="'navigator'"
                                >
                                    <ng-template #icon>
                                        @if (!previousIconTemplate() && !_previousIconTemplate()) {
                                            <svg data-p-icon="chevron-left" />
                                        }
                                        @if (previousIconTemplate() || _previousIconTemplate()) {
                                            <span>
                                                <ng-template *ngTemplateOutlet="previousIconTemplate() || _previousIconTemplate()"></ng-template>
                                            </span>
                                        }
                                    </ng-template>
                                </p-button>
                                <div [class]="cx('title')" [pBind]="ptm('title')">
                                    @if (currentView() === 'date') {
                                        <button
                                            type="button"
                                            (click)="switchToMonthView($event)"
                                            (keydown)="onContainerButtonKeydown($event)"
                                            [class]="cx('selectMonth')"
                                            [attr.disabled]="switchViewButtonDisabled() ? '' : undefined"
                                            [attr.aria-label]="getMonthName(month.month) + ', ' + getTranslation('chooseMonth')"
                                            pRipple
                                            [pBind]="ptm('selectMonth')"
                                            [attr.data-pc-group-section]="'navigator'"
                                        >
                                            {{ getMonthName(month.month) }}
                                        </button>
                                    }
                                    @if (currentView() !== 'year') {
                                        <button
                                            type="button"
                                            (click)="switchToYearView($event)"
                                            (keydown)="onContainerButtonKeydown($event)"
                                            [class]="cx('selectYear')"
                                            [attr.disabled]="switchViewButtonDisabled() ? '' : undefined"
                                            [attr.aria-label]="getYear(month) + ', ' + getTranslation('chooseYear')"
                                            pRipple
                                            [pBind]="ptm('selectYear')"
                                            [attr.data-pc-group-section]="'navigator'"
                                        >
                                            {{ getYear(month) }}
                                        </button>
                                    }
                                    @if (currentView() === 'year') {
                                        <span [class]="cx('decade')" [pBind]="ptm('decade')">
                                            @if (!decadeTemplate() && !_decadeTemplate()) {
                                                {{ yearPickerValues()[0] }} - {{ yearPickerValues()[yearPickerValues().length - 1] }}
                                            }
                                            <ng-container *ngTemplateOutlet="decadeTemplate() || _decadeTemplate(); context: { $implicit: yearPickerValues }"></ng-container>
                                        </span>
                                    }
                                </div>
                                <p-button
                                    rounded
                                    variant="text"
                                    severity="secondary"
                                    (keydown)="onContainerButtonKeydown($event)"
                                    [styleClass]="cx('pcNextButton')"
                                    (onClick)="onNextButtonClick($event)"
                                    [ngStyle]="{ visibility: i === months().length - 1 ? 'visible' : 'hidden' }"
                                    [ariaLabel]="nextIconAriaLabel"
                                    [pt]="ptm('pcNextButton')"
                                    [attr.data-pc-group-section]="'navigator'"
                                >
                                    <ng-template #icon>
                                        @if (!nextIconTemplate() && !_nextIconTemplate()) {
                                            <svg data-p-icon="chevron-right" />
                                        }
                                        @if (nextIconTemplate() || _nextIconTemplate()) {
                                            <ng-template *ngTemplateOutlet="nextIconTemplate() || _nextIconTemplate()"></ng-template>
                                        }
                                    </ng-template>
                                </p-button>
                            </div>
                            @if (currentView() === 'date') {
                                <table [class]="cx('dayView')" role="grid" [pBind]="ptm('table')">
                                    <thead [pBind]="ptm('tableHeader')">
                                        <tr [pBind]="ptm('tableHeaderRow')">
                                            @if (showWeek()) {
                                                <th [class]="cx('weekHeader')" [pBind]="ptm('weekHeader')">
                                                    <span [pBind]="ptm('weekHeaderLabel')">{{ getTranslation('weekHeader') }}</span>
                                                </th>
                                            }
                                            @for (weekDay of weekDays(); track $index; let begin = $first, end = $last) {
                                                <th [class]="cx('weekDayCell')" scope="col" [pBind]="ptm('weekDayCell')">
                                                    <span [class]="cx('weekDay')" [pBind]="ptm('weekDay')">{{ weekDay }}</span>
                                                </th>
                                            }
                                        </tr>
                                    </thead>
                                    <tbody [pBind]="ptm('tableBody')">
                                        @for (week of month.dates; track $index; let j = $index) {
                                            <tr [pBind]="ptm('tableBodyRow')">
                                                @if (showWeek()) {
                                                    <td [class]="cx('weekNumber')" [pBind]="ptm('weekNumber')">
                                                        <span [class]="cx('weekLabelContainer')" [pBind]="ptm('weekLabelContainer')">
                                                            {{ month.weekNumbers[j] }}
                                                        </span>
                                                    </td>
                                                }
                                                @for (date of week; track $index) {
                                                    <td [attr.aria-label]="formatDate(formatDateMetaToDate(date), 'DD, d MM yy')" [attr.aria-selected]="!!isSelected(date)" [class]="cx('dayCell', { date })" [pBind]="ptm('dayCell')">
                                                        @if (date.otherMonth ? showOtherMonths() : true) {
                                                            <span
                                                                [ngClass]="dayClass(date)"
                                                                (click)="onDateSelect($event, date)"
                                                                draggable="false"
                                                                [attr.aria-disabled]="$disabled() || !date.selectable ? true : null"
                                                                [attr.data-date]="formatDateKey(formatDateMetaToDate(date))"
                                                                (keydown)="onDateCellKeydown($event, date, i)"
                                                                pRipple
                                                                [pBind]="ptm('day')"
                                                            >
                                                                @if (!dateTemplate() && !_dateTemplate() && (date.selectable || (!disabledDateTemplate() && !_disabledDateTemplate()))) {
                                                                    {{ date.day }}
                                                                }
                                                                @if (date.selectable || (!disabledDateTemplate() && !_disabledDateTemplate())) {
                                                                    <ng-container *ngTemplateOutlet="dateTemplate() || _dateTemplate(); context: { $implicit: date }"></ng-container>
                                                                }
                                                                @if (!date.selectable) {
                                                                    <ng-container *ngTemplateOutlet="disabledDateTemplate() || _disabledDateTemplate(); context: { $implicit: date }"></ng-container>
                                                                }
                                                            </span>
                                                            @if (isSelected(date)) {
                                                                <div class="p-hidden-accessible" aria-live="polite">
                                                                    {{ date.day }}
                                                                </div>
                                                            }
                                                        }
                                                    </td>
                                                }
                                            </tr>
                                        }
                                    </tbody>
                                </table>
                            }
                        </div>
                    }
                </div>
                @if (currentView() === 'month') {
                    <div [class]="cx('monthView')" [pBind]="ptm('monthView')">
                        @for (m of monthPickerValues(); track $index; let i = $index) {
                            <span (click)="onMonthSelect($event, i)" (keydown)="onMonthCellKeydown($event, i)" [class]="cx('month', { month: m, index: i })" [attr.aria-disabled]="isMonthDisabled(i) ? true : null" pRipple [pBind]="ptm('month')">
                                {{ m }}
                                @if (isMonthSelected(i)) {
                                    <div class="p-hidden-accessible" aria-live="polite">
                                        {{ m }}
                                    </div>
                                }
                            </span>
                        }
                    </div>
                }
                @if (currentView() === 'year') {
                    <div [class]="cx('yearView')" [pBind]="ptm('yearView')">
                        @for (y of yearPickerValues(); track $index) {
                            <span (click)="onYearSelect($event, y)" (keydown)="onYearCellKeydown($event, y)" [class]="cx('year', { year: y })" pRipple [pBind]="ptm('year')">
                                {{ y }}
                                @if (isYearSelected(y)) {
                                    <div class="p-hidden-accessible" aria-live="polite">
                                        {{ y }}
                                    </div>
                                }
                            </span>
                        }
                    </div>
                }
            }
            @if ((showTime() || timeOnly()) && currentView() === 'date') {
                <div [class]="cx('timePicker')" [pBind]="ptm('timePicker')">
                    <div class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ timeAnnouncement() }}</div>
                    <div [class]="cx('hourPicker')" [pBind]="ptm('hourPicker')">
                        <p-button
                            rounded
                            variant="text"
                            severity="secondary"
                            [styleClass]="cx('pcIncrementButton')"
                            (keydown)="onContainerButtonKeydown($event)"
                            (keydown.enter)="incrementHour($event)"
                            (keydown.space)="incrementHour($event)"
                            (mousedown)="onTimePickerElementMouseDown($event, 0, 1)"
                            (mouseup)="onTimePickerElementMouseUp($event)"
                            (keyup.enter)="onTimePickerElementMouseUp($event)"
                            (keyup.space)="onTimePickerElementMouseUp($event)"
                            (mouseleave)="onTimePickerElementMouseLeave()"
                            [ariaLabel]="getTranslation('nextHour')"
                            [pt]="ptm('pcIncrementButton')"
                            [attr.data-pc-group-section]="'timepickerbutton'"
                        >
                            <ng-template #icon>
                                @if (!incrementIconTemplate() && !_incrementIconTemplate()) {
                                    <svg data-p-icon="chevron-up" [pBind]="ptm('pcIncrementButton')['icon']" />
                                }
                                <ng-template *ngTemplateOutlet="incrementIconTemplate() || _incrementIconTemplate()"></ng-template>
                            </ng-template>
                        </p-button>
                        <span [pBind]="ptm('hour')">{{ currentHour() < 10 ? '0' : '' }}{{ currentHour() }}</span>
                        <p-button
                            rounded
                            variant="text"
                            severity="secondary"
                            [styleClass]="cx('pcDecrementButton')"
                            (keydown)="onContainerButtonKeydown($event)"
                            (keydown.enter)="decrementHour($event)"
                            (keydown.space)="decrementHour($event)"
                            (mousedown)="onTimePickerElementMouseDown($event, 0, -1)"
                            (mouseup)="onTimePickerElementMouseUp($event)"
                            (keyup.enter)="onTimePickerElementMouseUp($event)"
                            (keyup.space)="onTimePickerElementMouseUp($event)"
                            (mouseleave)="onTimePickerElementMouseLeave()"
                            [ariaLabel]="getTranslation('prevHour')"
                            [pt]="ptm('pcDecrementButton')"
                            [attr.data-pc-group-section]="'timepickerbutton'"
                        >
                            <ng-template #icon>
                                @if (!decrementIconTemplate() && !_decrementIconTemplate()) {
                                    <svg data-p-icon="chevron-down" [pBind]="ptm('pcDecrementButton')['icon']" />
                                }
                                <ng-template *ngTemplateOutlet="decrementIconTemplate() || _decrementIconTemplate()"></ng-template>
                            </ng-template>
                        </p-button>
                    </div>
                    <div class="p-datepicker-separator" [pBind]="ptm('separatorContainer')">
                        <span [pBind]="ptm('separator')">{{ timeSeparator() }}</span>
                    </div>
                    <div [class]="cx('minutePicker')" [pBind]="ptm('minutePicker')">
                        <p-button
                            rounded
                            variant="text"
                            severity="secondary"
                            [styleClass]="cx('pcIncrementButton')"
                            (keydown)="onContainerButtonKeydown($event)"
                            (keydown.enter)="incrementMinute($event)"
                            (keydown.space)="incrementMinute($event)"
                            (mousedown)="onTimePickerElementMouseDown($event, 1, 1)"
                            (mouseup)="onTimePickerElementMouseUp($event)"
                            (keyup.enter)="onTimePickerElementMouseUp($event)"
                            (keyup.space)="onTimePickerElementMouseUp($event)"
                            (mouseleave)="onTimePickerElementMouseLeave()"
                            [ariaLabel]="getTranslation('nextMinute')"
                            [pt]="ptm('pcIncrementButton')"
                            [attr.data-pc-group-section]="'timepickerbutton'"
                        >
                            <ng-template #icon>
                                @if (!incrementIconTemplate() && !_incrementIconTemplate()) {
                                    <svg data-p-icon="chevron-up" [pBind]="ptm('pcIncrementButton')['icon']" />
                                }
                                <ng-template *ngTemplateOutlet="incrementIconTemplate() || _incrementIconTemplate()"></ng-template>
                            </ng-template>
                        </p-button>
                        <span [pBind]="ptm('minute')">{{ currentMinute() < 10 ? '0' : '' }}{{ currentMinute() }}</span>
                        <p-button
                            rounded
                            variant="text"
                            severity="secondary"
                            [styleClass]="cx('pcDecrementButton')"
                            (keydown)="onContainerButtonKeydown($event)"
                            (keydown.enter)="decrementMinute($event)"
                            (keydown.space)="decrementMinute($event)"
                            (mousedown)="onTimePickerElementMouseDown($event, 1, -1)"
                            (mouseup)="onTimePickerElementMouseUp($event)"
                            (keyup.enter)="onTimePickerElementMouseUp($event)"
                            (keyup.space)="onTimePickerElementMouseUp($event)"
                            (mouseleave)="onTimePickerElementMouseLeave()"
                            [ariaLabel]="getTranslation('prevMinute')"
                            [pt]="ptm('pcDecrementButton')"
                            [attr.data-pc-group-section]="'timepickerbutton'"
                        >
                            <ng-template #icon>
                                @if (!decrementIconTemplate() && !_decrementIconTemplate()) {
                                    <svg data-p-icon="chevron-down" [pBind]="ptm('pcDecrementButton')['icon']" />
                                }
                                <ng-template *ngTemplateOutlet="decrementIconTemplate() || _decrementIconTemplate()"></ng-template>
                            </ng-template>
                        </p-button>
                    </div>
                    @if (showSeconds()) {
                        <div [class]="cx('separator')" [pBind]="ptm('separatorContainer')">
                            <span [pBind]="ptm('separator')">{{ timeSeparator() }}</span>
                        </div>
                    }
                    @if (showSeconds()) {
                        <div [class]="cx('secondPicker')" [pBind]="ptm('secondPicker')">
                            <p-button
                                rounded
                                variant="text"
                                severity="secondary"
                                [styleClass]="cx('pcIncrementButton')"
                                (keydown)="onContainerButtonKeydown($event)"
                                (keydown.enter)="incrementSecond($event)"
                                (keydown.space)="incrementSecond($event)"
                                (mousedown)="onTimePickerElementMouseDown($event, 2, 1)"
                                (mouseup)="onTimePickerElementMouseUp($event)"
                                (keyup.enter)="onTimePickerElementMouseUp($event)"
                                (keyup.space)="onTimePickerElementMouseUp($event)"
                                (mouseleave)="onTimePickerElementMouseLeave()"
                                [ariaLabel]="getTranslation('nextSecond')"
                                [pt]="ptm('pcIncrementButton')"
                                [attr.data-pc-group-section]="'timepickerbutton'"
                            >
                                <ng-template #icon>
                                    @if (!incrementIconTemplate() && !_incrementIconTemplate()) {
                                        <svg data-p-icon="chevron-up" [pBind]="ptm('pcIncrementButton')['icon']" />
                                    }
                                    <ng-template *ngTemplateOutlet="incrementIconTemplate() || _incrementIconTemplate()"></ng-template>
                                </ng-template>
                            </p-button>
                            <span [pBind]="ptm('second')">{{ currentSecond() < 10 ? '0' : '' }}{{ currentSecond() }}</span>
                            <p-button
                                rounded
                                variant="text"
                                severity="secondary"
                                [styleClass]="cx('pcDecrementButton')"
                                (keydown)="onContainerButtonKeydown($event)"
                                (keydown.enter)="decrementSecond($event)"
                                (keydown.space)="decrementSecond($event)"
                                (mousedown)="onTimePickerElementMouseDown($event, 2, -1)"
                                (mouseup)="onTimePickerElementMouseUp($event)"
                                (keyup.enter)="onTimePickerElementMouseUp($event)"
                                (keyup.space)="onTimePickerElementMouseUp($event)"
                                (mouseleave)="onTimePickerElementMouseLeave()"
                                [ariaLabel]="getTranslation('prevSecond')"
                                [pt]="ptm('pcDecrementButton')"
                                [attr.data-pc-group-section]="'timepickerbutton'"
                            >
                                <ng-template #icon>
                                    @if (!decrementIconTemplate() && !_decrementIconTemplate()) {
                                        <svg data-p-icon="chevron-down" [pBind]="ptm('pcDecrementButton')['icon']" />
                                    }
                                    <ng-template *ngTemplateOutlet="decrementIconTemplate() || _decrementIconTemplate()"></ng-template>
                                </ng-template>
                            </p-button>
                        </div>
                    }
                    @if (hourFormat() === '12') {
                        <div [class]="cx('separator')" [pBind]="ptm('separatorContainer')">
                            <span [pBind]="ptm('separator')">{{ timeSeparator() }}</span>
                        </div>
                    }
                    @if (hourFormat() === '12') {
                        <div [class]="cx('ampmPicker')" [pBind]="ptm('ampmPicker')">
                            <p-button
                                text
                                rounded
                                severity="secondary"
                                [styleClass]="cx('pcIncrementButton')"
                                (keydown)="onContainerButtonKeydown($event)"
                                (onClick)="toggleAMPM($event)"
                                (keydown.enter)="toggleAMPM($event)"
                                [ariaLabel]="getTranslation('am')"
                                [pt]="ptm('pcIncrementButton')"
                                [attr.data-pc-group-section]="'timepickerbutton'"
                            >
                                <ng-template #icon>
                                    @if (!incrementIconTemplate() && !_incrementIconTemplate()) {
                                        <svg data-p-icon="chevron-up" [pBind]="ptm('pcIncrementButton')['icon']" />
                                    }
                                    <ng-template *ngTemplateOutlet="incrementIconTemplate() || _incrementIconTemplate()"></ng-template>
                                </ng-template>
                            </p-button>
                            <span [pBind]="ptm('ampm')">{{ getTranslation(pm() ? 'pm' : 'am') }}</span>
                            <p-button
                                text
                                rounded
                                severity="secondary"
                                [styleClass]="cx('pcDecrementButton')"
                                (keydown)="onContainerButtonKeydown($event)"
                                (click)="toggleAMPM($event)"
                                (keydown.enter)="toggleAMPM($event)"
                                [ariaLabel]="getTranslation('pm')"
                                [pt]="ptm('pcDecrementButton')"
                                [attr.data-pc-group-section]="'timepickerbutton'"
                            >
                                <ng-template #icon>
                                    @if (!decrementIconTemplate() && !_decrementIconTemplate()) {
                                        <svg data-p-icon="chevron-down" [pBind]="ptm('pcDecrementButton')['icon']" />
                                    }
                                    <ng-template *ngTemplateOutlet="decrementIconTemplate() || _decrementIconTemplate()"></ng-template>
                                </ng-template>
                            </p-button>
                        </div>
                    }
                </div>
            }
            @if (showButtonBar()) {
                <div [class]="cx('buttonbar')" [pBind]="ptm('buttonbar')">
                    @if (buttonBarTemplate() || _buttonBarTemplate()) {
                        <ng-container *ngTemplateOutlet="buttonBarTemplate() || _buttonBarTemplate(); context: { todayCallback: onTodayButtonClick.bind(this), clearCallback: onClearButtonClick.bind(this) }"></ng-container>
                    } @else {
                        <p-button
                            size="small"
                            [styleClass]="cx('pcTodayButton')"
                            [label]="getTranslation('today')"
                            (keydown)="onContainerButtonKeydown($event)"
                            (onClick)="onTodayButtonClick($event)"
                            [ngClass]="todayButtonStyleClass()"
                            severity="secondary"
                            variant="text"
                            size="small"
                            [pt]="ptm('pcTodayButton')"
                            [attr.data-pc-group-section]="'button'"
                        />
                        <p-button
                            size="small"
                            [styleClass]="cx('pcClearButton')"
                            [label]="getTranslation('clear')"
                            (keydown)="onContainerButtonKeydown($event)"
                            (onClick)="onClearButtonClick($event)"
                            [ngClass]="clearButtonStyleClass()"
                            severity="secondary"
                            variant="text"
                            size="small"
                            [pt]="ptm('pcClearButton')"
                            [attr.data-pc-group-section]="'button'"
                        />
                    }
                </div>
            }
        </ng-template>
    `,
    providers: [DATEPICKER_VALUE_ACCESSOR, DatePickerStyle, { provide: DATEPICKER_INSTANCE, useExisting: DatePicker }, { provide: PARENT_INSTANCE, useExisting: DatePicker }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style]': "sx('root')"
    }
})
export class DatePicker extends BaseInput<DatePickerPassThrough> {
    private zone = inject(NgZone);
    overlayService = inject(OverlayService);

    componentName = 'DatePicker';

    protected readonly iconData = iconData;

    bindDirectiveInstance = inject(Bind, { self: true });

    $pcDatePicker: DatePicker | undefined = inject(DATEPICKER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    iconDisplay = input<'input' | 'button'>('button');
    /**
     * Inline style of the input field.
     * @group Props
     */
    inputStyle = input<{ [klass: string]: any } | null | undefined>();
    /**
     * Identifier of the focus input to match a label defined for the component.
     * @group Props
     */
    inputId = input<string | undefined>();
    /**
     * Style class of the input field.
     * @group Props
     */
    inputStyleClass = input<string | undefined>();
    /**
     * Placeholder text for the input.
     * @group Props
     */
    placeholder = input<string | undefined>();
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    ariaLabelledBy = input<string | undefined>();
    /**
     * Defines a string that labels the input for accessibility.
     * @group Props
     */
    ariaLabel = input<string | undefined>();
    /**
     * Establishes relationships between the input and the element(s) that describe it, as one or more element IDs.
     * @group Props
     */
    ariaDescribedBy = input<string | undefined>();

    /**
     * Defines a string that labels the icon button for accessibility.
     * @group Props
     */
    iconAriaLabel = input<string | undefined>();
    /**
     * Format of the date which can also be defined at locale settings.
     * @group Props
     */
    dateFormat = input<string | undefined>();
    /**
     * Separator for multiple selection mode.
     * @group Props
     */
    multipleSeparator = input<string>(',');
    /**
     * Separator for joining start and end dates on range selection mode.
     * @group Props
     */
    rangeSeparator = input<string>('-');
    /**
     * When enabled, displays the datepicker as inline. Default is false for popup mode.
     * @group Props
     */
    inline = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether to display dates in other months (non-selectable) at the start or end of the current month. To make these days selectable use the selectOtherMonths option.
     * @group Props
     */
    showOtherMonths = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether days in other months shown before or after the current month are selectable. This only applies if the showOtherMonths option is set to true.
     * @group Props
     */
    selectOtherMonths = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * When enabled, displays a button with icon next to input.
     * @group Props
     */
    showIcon = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Icon of the datepicker button: a CSS class such as `pi pi-calendar`, or an icon of `@exhaustive-ui/icons` such as `calendar`, drawn inline as an svg.
     * @group Props
     */
    icon = input<IconValue | undefined>();
    /**
     * When specified, prevents entering the date manually with keyboard.
     * @group Props
     */
    readonlyInput = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * The cutoff year for determining the century for a date.
     * @group Props
     */
    shortYearCutoff = input<any>('+10');
    /**
     * Specifies 12 or 24 hour format.
     * @group Props
     */
    hourFormat = input<string, string | number>('24', { transform: (value: string | number) => String(value) });
    /**
     * Whether to display timepicker only.
     * @group Props
     */
    timeOnly = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Hours to change per step.
     * @group Props
     */
    stepHour = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Minutes to change per step.
     * @group Props
     */
    stepMinute = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Seconds to change per step.
     * @group Props
     */
    stepSecond = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Whether to show the seconds in time picker.
     * @group Props
     */
    showSeconds = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When disabled, datepicker will not be visible with input focus.
     * @group Props
     */
    showOnFocus = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When enabled, datepicker will show week numbers.
     * @group Props
     */
    showWeek = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When enabled, datepicker will start week numbers from first day of the year.
     * @group Props
     */
    startWeekFromFirstDayOfYear = input<boolean>(false);
    /**
     * When enabled, a clear icon is displayed to clear the value.
     * @group Props
     */
    showClear = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Type of the value to write back to ngModel, default is date and alternative is string.
     * @group Props
     */
    dataType = input<string>('date');
    /**
     * Defines the quantity of the selection, valid values are "single", "multiple" and "range".
     * @group Props
     */
    selectionMode = input<'single' | 'multiple' | 'range' | undefined>('single');
    /**
     * Maximum number of selectable dates in multiple mode.
     * @group Props
     */
    maxDateCount = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Whether to display today and clear buttons at the footer
     * @group Props
     */
    showButtonBar = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Style class of the today button.
     * @group Props
     */
    todayButtonStyleClass = input<string | undefined>();
    /**
     * Style class of the clear button.
     * @group Props
     */
    clearButtonStyleClass = input<string | undefined>();
    /**
     * When present, it specifies that the component should automatically get focus on load.
     * @group Props
     */
    autofocus = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    autoZIndex = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    baseZIndex = input<number, unknown>(0, { transform: numberAttribute });
    /**
     * Style class of the datetimepicker container element.
     * @group Props
     */
    panelStyleClass = input<string | undefined>();
    /**
     * Inline style of the datetimepicker container element.
     * @group Props
     */
    panelStyle = input<any>();
    /**
     * Keep invalid value when input blur.
     * @group Props
     */
    keepInvalid = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether to hide the overlay on date selection.
     * @group Props
     */
    hideOnDateTimeSelect = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When enabled, datepicker overlay is displayed as optimized for touch devices.
     * @group Props
     */
    touchUI = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Separator of time selector.
     * @group Props
     */
    timeSeparator = input<string>(':');
    /**
     * When enabled, can only focus on elements inside the datepicker.
     * @group Props
     */
    focusTrap = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Index of the element in tabbing order.
     * @group Props
     */
    tabindex = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * The minimum selectable date: a `Date`, an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter.
     * @group Props
     */
    minDate = input<Date | string | unknown | undefined | null>();
    /**
     * The maximum selectable date: a `Date`, an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter.
     * @group Props
     */
    maxDate = input<Date | string | unknown | undefined | null>();
    /**
     * Array with dates that should be disabled (not selectable). Each one is a `Date`, an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter.
     * @group Props
     */
    disabledDates = input<(Date | string | unknown)[]>();
    /**
     * Array with weekday numbers that should be disabled (not selectable).
     * @group Props
     */
    disabledDays = input<number[]>();
    /**
     * Whether to display timepicker.
     * @group Props
     */
    showTime = input<boolean>();
    /**
     * An array of options for responsive design.
     * @group Props
     */
    responsiveOptions = input<DatePickerResponsiveOptions[]>();
    /**
     * Number of months to display.
     * @group Props
     */
    numberOfMonths = input<number>(1);
    /**
     * Defines the first of the week for various date calculations, 0 for Sunday to 6 for Saturday. Defaults to the `firstDayOfWeek` of the translation
     * when the application sets it, otherwise to the first day of the week of the locale.
     * @group Props
     */
    firstDayOfWeek = input<number>();
    /**
     * Type of view to display, valid values are "date" for datepicker and "month" for month picker.
     * @group Props
     */
    view = input<DatePickerTypeView>('date');
    /**
     * Set the date to highlight on first opening if the field is blank: a `Date`, an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter.
     * @group Props
     */
    defaultDate = input<Date | string | unknown | null>();
    /**
     * Locale of the names of the months and the days and of the first day of the week, when the translation does not set them. Defaults to the
     * locale of the application.
     * @group Props
     */
    locale = input<string | undefined>();
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    /**
     * Presets listed next to the calendar when selectionMode is `range`: keys of built-in presets such as `today`, `last7Days` or `lastMonth`, and custom presets with a label and a range. Ignored in the single and multiple selection modes and with timeOnly. Below the calendar on screens narrower than 768px.
     * @group Props
     */
    presets = input<(DateRangePresetKey | DateRangePreset)[] | null | undefined>();
    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });
    /**
     * Callback to invoke on focus of input field.
     * @param {Event} event - browser event.
     * @group Emits
     */
    readonly onFocus = output<Event>();
    /**
     * Callback to invoke on blur of input field.
     * @param {Event} event - browser event.
     * @group Emits
     */
    readonly onBlur = output<Event>();
    /**
     * Callback to invoke when date panel closed.
     * @param {HTMLDivElement} element - The element being transitioned/animated.
     * @group Emits
     */
    readonly onClose = output<HTMLElement>();
    /**
     * Callback to invoke on date select.
     * @param {Date} date - date value: a `Date` with the default DateAdapter, otherwise the value type of the DateAdapter (an array in the time picker
     * of the range and multiple modes).
     * @group Emits
     */
    readonly onSelect = output<any>();
    /**
     * Callback to invoke when input field cleared.
     * @group Emits
     */
    readonly onClear = output<any>();
    /**
     * Callback to invoke when input field is being typed.
     * @param {Event} event - browser event
     * @group Emits
     */
    readonly onInput = output<any>();
    /**
     * Callback to invoke when today button is clicked.
     * @param {Date} date - today as a date instance with the default DateAdapter, otherwise the value type of the DateAdapter.
     * @group Emits
     */
    readonly onTodayClick = output<any>();
    /**
     * Callback to invoke when clear button is clicked.
     * @param {Event} event - browser event.
     * @group Emits
     */
    readonly onClearClick = output<any>();
    /**
     * Callback to invoke when a month is changed using the navigators.
     * @param {DatePickerMonthChangeEvent} event - custom month change event.
     * @group Emits
     */
    readonly onMonthChange = output<DatePickerMonthChangeEvent>();
    /**
     * Callback to invoke when a year is changed using the navigators.
     * @param {DatePickerYearChangeEvent} event - custom year change event.
     * @group Emits
     */
    readonly onYearChange = output<DatePickerYearChangeEvent>();
    /**
     * Callback to invoke when clicked outside of the date panel.
     * @group Emits
     */
    readonly onClickOutside = output<any>();
    /**
     * Callback to invoke when datepicker panel is shown.
     * @param {HTMLDivElement} element - The element being transitioned/animated.
     * @group Emits
     */
    readonly onShow = output<HTMLElement>();

    /**
     * Callback to invoke when a preset of the list is picked, after the value is set.
     * @param {DatePickerPresetSelectEvent} event - Custom preset select event.
     * @group Emits
     */
    readonly onPresetSelect = output<DatePickerPresetSelectEvent>();

    readonly inputfieldViewChild = viewChild<Nullable<ElementRef>>('inputfield');

    contentViewChild = viewChild<ElementRef>('contentWrapper');

    _componentStyle = inject(DatePickerStyle);

    /** Reads the values of the model and of the date inputs, and writes the picked dates, through the DateAdapter. */
    readonly dates = new DatePickerDates(inject(DateAdapter));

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

    /** The defaultDate input as a wall clock date of the display zone. */
    readonly $defaultDate = computed(() => this.dates.read(this.defaultDate()));

    value = signal<any>(undefined);

    months = signal<Month[]>(undefined!);

    weekDays = signal<Nullable<string[]>>(undefined);

    currentMonth = signal<number>(undefined!);

    currentYear = signal<number>(undefined!);

    currentHour = signal<Nullable<number>>(undefined);

    currentMinute = signal<Nullable<number>>(undefined);

    currentSecond = signal<Nullable<number>>(undefined);

    pm = signal<Nullable<boolean>>(undefined);

    // Text of the time picker live region, so screen readers announce the time when it changes.
    timeAnnouncement = computed(() => {
        const pad = (value: Nullable<number>) => (value == null ? '' : `${value < 10 ? '0' : ''}${value}`);
        const separator = this.timeSeparator();
        let time = pad(this.currentHour()) + separator + pad(this.currentMinute());
        if (this.showSeconds()) time += separator + pad(this.currentSecond());
        if (this.hourFormat() == '12') time += ' ' + this.getTranslation(this.pm() ? 'pm' : 'am');
        return time;
    });

    mask = signal<Nullable<HTMLDivElement>>(undefined);

    maskClickListener = signal<VoidListener>(undefined);

    overlay = signal<Nullable<HTMLElement>>(undefined);

    responsiveStyleElement = signal<HTMLStyleElement | undefined | null>(undefined);

    overlayVisible = signal<Nullable<boolean>>(undefined);

    overlayMinWidth = signal<Nullable<number>>(undefined);

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    timePickerTimer = signal<any>(undefined);

    documentClickListener = signal<VoidListener>(undefined);

    animationEndListener = signal<VoidListener>(undefined);

    ticksTo1970 = signal<Nullable<number>>(undefined);

    yearOptions = signal<Nullable<number[]>>(undefined);

    focus = signal<Nullable<boolean>>(undefined);

    isKeydown = signal<Nullable<boolean>>(undefined);

    dayClass(date) {
        return this._componentStyle.classes.day({ instance: this, date: date });
    }

    /**
     * Custom template for date cells.
     * @param {DatePickerDateTemplateContext} context - date template context.
     * @group Templates
     */
    readonly dateTemplate = contentChild<Nullable<TemplateRef<DatePickerDateTemplateContext>>>('date', { descendants: false });

    /**
     * Custom template for header section.
     * @group Templates
     */
    readonly headerTemplate = contentChild<Nullable<TemplateRef<void>>>('header', { descendants: false });

    /**
     * Custom template for footer section.
     * @group Templates
     */
    readonly footerTemplate = contentChild<Nullable<TemplateRef<void>>>('footer', { descendants: false });

    /**
     * Custom template for disabled date cells.
     * @param {DatePickerDisabledDateTemplateContext} context - disabled date template context.
     * @group Templates
     */
    readonly disabledDateTemplate = contentChild<Nullable<TemplateRef<DatePickerDisabledDateTemplateContext>>>('disabledDate', { descendants: false });

    /**
     * Custom template for decade view.
     * @param {DatePickerDecadeTemplateContext} context - decade template context.
     * @group Templates
     */
    readonly decadeTemplate = contentChild<Nullable<TemplateRef<DatePickerDecadeTemplateContext>>>('decade', { descendants: false });

    /**
     * Custom template for previous month icon.
     * @group Templates
     */
    readonly previousIconTemplate = contentChild<Nullable<TemplateRef<void>>>('previousicon', { descendants: false });

    /**
     * Custom template for next month icon.
     * @group Templates
     */
    readonly nextIconTemplate = contentChild<Nullable<TemplateRef<void>>>('nexticon', { descendants: false });

    /**
     * Custom template for trigger icon.
     * @group Templates
     */
    readonly triggerIconTemplate = contentChild<Nullable<TemplateRef<void>>>('triggericon', { descendants: false });

    /**
     * Custom template for clear icon.
     * @group Templates
     */
    readonly clearIconTemplate = contentChild<Nullable<TemplateRef<void>>>('clearicon', { descendants: false });

    /**
     * Custom template for decrement icon.
     * @group Templates
     */
    readonly decrementIconTemplate = contentChild<Nullable<TemplateRef<void>>>('decrementicon', { descendants: false });

    /**
     * Custom template for increment icon.
     * @group Templates
     */
    readonly incrementIconTemplate = contentChild<Nullable<TemplateRef<void>>>('incrementicon', { descendants: false });

    /**
     * Custom template for input icon.
     * @param {DatePickerInputIconTemplateContext} context - input icon template context.
     * @group Templates
     */
    readonly inputIconTemplate = contentChild<Nullable<TemplateRef<DatePickerInputIconTemplateContext>>>('inputicon', { descendants: false });

    /**
     * Custom template for button bar.
     * @param {DatePickerButtonBarTemplateContext} context - button bar template context.
     * @group Templates
     */
    readonly buttonBarTemplate = contentChild<Nullable<TemplateRef<DatePickerButtonBarTemplateContext>>>('buttonbar', { descendants: false });

    /**
     * Custom content of a preset.
     * @param {DatePickerPresetTemplateContext} context - preset context.
     * @group Templates
     */
    readonly presetTemplate = contentChild<Nullable<TemplateRef<DatePickerPresetTemplateContext>>>('preset', { descendants: false });

    readonly presetListViewChild = viewChild<ElementRef<HTMLUListElement>>('presetList');

    readonly _dateTemplate = computed<TemplateRef<DatePickerDateTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => !['decade', 'disabledDate', 'header', 'inputicon', 'buttonbar', 'previousicon', 'nexticon', 'triggericon', 'clearicon', 'decrementicon', 'incrementicon', 'footer', 'preset'].includes(item.getType()))
                .at(-1)?.template
    );

    readonly _headerTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'header')
                .at(-1)?.template
    );

    readonly _footerTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'footer')
                .at(-1)?.template
    );

    readonly _disabledDateTemplate = computed<TemplateRef<DatePickerDisabledDateTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'disabledDate')
                .at(-1)?.template
    );

    readonly _decadeTemplate = computed<TemplateRef<DatePickerDecadeTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'decade')
                .at(-1)?.template
    );

    readonly _previousIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'previousicon')
                .at(-1)?.template
    );

    readonly _nextIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'nexticon')
                .at(-1)?.template
    );

    readonly _triggerIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'triggericon')
                .at(-1)?.template
    );

    readonly _clearIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'clearicon')
                .at(-1)?.template
    );

    readonly _decrementIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'decrementicon')
                .at(-1)?.template
    );

    readonly _incrementIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'incrementicon')
                .at(-1)?.template
    );

    readonly _inputIconTemplate = computed<TemplateRef<DatePickerInputIconTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'inputicon')
                .at(-1)?.template
    );

    readonly _buttonBarTemplate = computed<TemplateRef<DatePickerButtonBarTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'buttonbar')
                .at(-1)?.template
    );

    scrollHandler = signal<Nullable<ConnectedOverlayScrollHandler>>(undefined);

    documentResizeListener = signal<VoidListener>(undefined);

    navigationState = signal<Nullable<NavigationState>>(null);

    isMonthNavigate = signal<Nullable<boolean>>(undefined);

    translationSubscription = signal<Nullable<Subscription>>(undefined);

    currentView = linkedSignal<Nullable<string>>(() => this.view());

    attributeSelector: Nullable<string> = uuid('pn_id_');

    panelId: Nullable<string> = this.attributeSelector + '_panel';

    preventFocus = signal<Nullable<boolean>>(undefined);

    _focusKey = signal<Nullable<string>>(null);

    private window: Window = this.document.defaultView as Window;

    /******************** Presets ********************/

    private readonly presetTranslationChange = toSignal(this.config.translationObserver, { initialValue: null });

    /** The current day of the relative presets, read again each time the panel opens. */
    readonly presetToday = signal(this.dates.now());

    readonly presetListFocused = signal(false);

    readonly focusedPresetIndex = signal(-1);

    readonly presetAnnouncement = signal('');

    /** Whether the presets are rendered: range selection with at least one preset, and a calendar. */
    readonly $presetsActive = computed(() => this.isRangeSelection() && !this.timeOnly() && this.presetOptions().length > 0);

    /**
     * The presets of the list, with their ranges computed for the current day and the first day of the week of the calendar.
     * @group Props
     */
    readonly presetOptions = computed<DatePickerPresetOption[]>(() => {
        const presets = this.presets();
        if (!presets?.length || !this.isRangeSelection()) return [];
        this.presetTranslationChange();
        const firstDayOfWeek = Number(this.getFirstDateOfWeek() || 0);
        return datePresetOptions(presets, {
            labels: this.presetLabels(),
            today: this.presetToday(),
            firstDayOfWeek: Number.isInteger(firstDayOfWeek) ? firstDayOfWeek : 0,
            minDate: this.$minDate(),
            maxDate: this.$maxDate(),
            readDate: (value) => this.dates.read(value)
        });
    });

    /**
     * Key of the preset that matches the selected range, null when none matches.
     * @group Props
     */
    readonly activePresetKey = computed<string | null>(() => {
        const value = this.value();
        if (!Array.isArray(value) || !value[0] || !value[1]) return null;
        return this.presetOptions().find((option) => !option.disabled && dateRangeEquals(option.range, value))?.key ?? null;
    });

    private presetLabels(): Required<DatePresetsTranslation> {
        const translated = this.config.getTranslation('datePresets') as DatePresetsTranslation | undefined;
        const labels = { ...DATE_PRESETS_DEFAULT_TRANSLATION };
        for (const [key, value] of Object.entries(translated ?? {})) {
            if (typeof value === 'string' && value) labels[key as keyof DatePresetsTranslation] = value;
        }
        return labels;
    }

    presetLabel(key: keyof DatePresetsTranslation): string {
        this.presetTranslationChange();
        return this.presetLabels()[key];
    }

    presetId(index: number) {
        return `${this.panelId}_preset_${index}`;
    }

    /**
     * Selects a preset of the list by its key.
     * @param key - key of the preset.
     * @param event - browser event.
     * @group Method
     */
    selectPreset(key: string, event?: Event) {
        const index = this.presetOptions().findIndex((option) => option.key === key);
        if (index > -1) this.pickPreset(this.presetOptions()[index], index, event);
    }

    onPresetListFocus() {
        this.presetListFocused.set(true);
        if (this.focusedPresetIndex() < 0) this.focusedPresetIndex.set(this.initialPresetIndex());
    }

    onPresetListBlur() {
        this.presetListFocused.set(false);
    }

    onPresetListKeydown(event: KeyboardEvent) {
        if (event.key === 'Tab') {
            if (!this.inline()) this.trapFocus(event);
            return;
        }
        if (event.key === 'Escape') {
            if (!this.inline()) {
                this.inputfieldViewChild()?.nativeElement.focus();
                this.overlayVisible.set(false);
                event.preventDefault();
            }
            return;
        }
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
            this.document.getElementById(this.presetId(next))?.scrollIntoView?.({ block: 'nearest' });
        }
        event.preventDefault();
    }

    onPresetClick(event: MouseEvent, preset: DatePickerPresetOption, index: number) {
        this.presetListViewChild()?.nativeElement.focus();
        this.pickPreset(preset, index, event);
    }

    private initialPresetIndex(): number {
        const options = this.presetOptions();
        const active = untracked(() => this.activePresetKey());
        const index = options.findIndex((option) => option.key === active);
        return index > -1 ? index : options.findIndex((option) => !option.disabled);
    }

    private pickPreset(preset: DatePickerPresetOption, index: number, event?: Event) {
        if (preset.disabled || !preset.range || this.$disabled()) return;
        this.focusedPresetIndex.set(index);
        const range: DateRange = [new Date(preset.range[0]), new Date(preset.range[1])];
        if (this.showTime()) range[1].setHours(23, 59, 0, 0);
        this.updateModel(range);
        this.updateInputfield();
        this.showRange(range);
        const speak = (date: Date) => this.formatDate(date, 'DD, d MM yy');
        const message = this.presetLabel('presetSelectedMessage').split('{0}').join(speak(range[0])).split('{1}').join(speak(range[1])).split('{2}').join(preset.label);
        // A repeated message is changed slightly so that screen readers read it again.
        this.presetAnnouncement.set(message === this.presetAnnouncement() ? message + ' ' : message);
        this.onSelect.emit(this.dates.write(range[1]));
        this.onPresetSelect.emit({ originalEvent: event, preset, value: this.dates.writeValue(range) });
        if (!this.inline() && this.hideOnDateTimeSelect()) {
            this.hideOverlay();
            if (this.mask()) this.disableModality();
        }
    }

    /** Shows the months of a range: the last day on the last month, unless the first day would leave the view. */
    private showRange(range: DateRange) {
        const months = Math.max(1, this.numberOfMonths());
        const first = Math.max(range[0].getFullYear() * 12 + range[0].getMonth(), range[1].getFullYear() * 12 + range[1].getMonth() - (months - 1));
        this.currentView.set('date');
        this.currentMonth.set(first % 12);
        this.currentYear.set(Math.floor(first / 12));
        this.createMonths(this.currentMonth(), this.currentYear());
        if (this.showTime()) {
            this.setCurrentHourPM(range[1].getHours());
            this.currentMinute.set(range[1].getMinutes());
            this.currentSecond.set(0);
        }
        if (this.inline()) {
            afterNextRender(
                () => {
                    this.preventFocus.set(true);
                    this.initFocusableCell();
                },
                { injector: this.injector }
            );
        }
    }

    get iconButtonAriaLabel() {
        return this.iconAriaLabel() ? this.iconAriaLabel() : this.getTranslation('chooseDate');
    }

    get prevIconAriaLabel() {
        return this.currentView() === 'year' ? this.getTranslation('prevDecade') : this.currentView() === 'month' ? this.getTranslation('prevYear') : this.getTranslation('prevMonth');
    }

    get nextIconAriaLabel() {
        return this.currentView() === 'year' ? this.getTranslation('nextDecade') : this.currentView() === 'month' ? this.getTranslation('nextYear') : this.getTranslation('nextMonth');
    }

    constructor() {
        super();

        let formatBound = false;
        effect(() => {
            this.dateFormat();
            this.hourFormat();

            if (formatBound) {
                untracked(() => this.updateInputfield());
            }
            formatBound = true;
        });

        let restrictionsBound = false;
        effect(() => {
            this.$minDate();
            this.$maxDate();
            this.$disabledDates();
            this.disabledDays();

            if (restrictionsBound) {
                untracked(() => {
                    if (this.currentMonth() != undefined && this.currentMonth() != null && this.currentYear()) {
                        this.createMonths(this.currentMonth(), this.currentYear());
                    }
                });
            }
            restrictionsBound = true;
        });

        let showTimeBound = false;
        effect(() => {
            const showTime = this.showTime();

            if (showTimeBound || showTime !== undefined) {
                untracked(() => {
                    if (this.currentHour() === undefined) {
                        this.initTime(this.value() || this.dates.now());
                    }
                    this.updateInputfield();
                });
            }
            showTimeBound = true;
        });

        let responsiveBound = false;
        effect(() => {
            this.responsiveOptions();
            this.numberOfMonths();

            if (responsiveBound) {
                untracked(() => {
                    this.destroyResponsiveStyleElement();
                    this.createResponsiveStyle();
                });
            }
            responsiveBound = true;
        });

        let firstDayOfWeekBound = false;
        effect(() => {
            const firstDayOfWeek = this.firstDayOfWeek();

            if (firstDayOfWeekBound || firstDayOfWeek !== undefined) {
                untracked(() => this.createWeekDays());
            }
            firstDayOfWeekBound = true;
        });

        // the names and the first day of the week follow the locale and the translation
        let dateNamesBound = false;
        effect(() => {
            this.dateNames();

            if (dateNamesBound) {
                untracked(() => {
                    this.createWeekDays();
                    if (this.currentMonth() != null && this.currentYear()) {
                        this.createMonths(this.currentMonth(), this.currentYear());
                    }
                });
            }
            dateNamesBound = true;
        });

        let defaultDateBound = false;
        effect(() => {
            const defaultDate = this.$defaultDate();

            if (defaultDateBound) {
                untracked(() => {
                    const date = defaultDate || this.dates.now();
                    this.currentMonth.set(date.getMonth());
                    this.currentYear.set(date.getFullYear());
                    this.initTime(date);
                    this.createMonths(this.currentMonth(), this.currentYear());
                });
            }
            defaultDateBound = true;
        });

        effect(() => {
            const contentViewChild = this.contentViewChild();

            untracked(() => {
                if (contentViewChild && this.overlay()) {
                    if (this.isMonthNavigate()) {
                        Promise.resolve(null).then(() => this.updateFocus());
                        this.isMonthNavigate.set(false);
                    } else {
                        if (!this.focus() && !this.inline()) {
                            this.initFocusableCell();
                        }
                    }
                }
            });
        });

        afterNextRender(() => {
            if (this.inline()) {
                this.contentViewChild() && this.contentViewChild()!.nativeElement.setAttribute(this.attributeSelector, '');
                // make one cell tabbable so Tab and Shift+Tab move between the header buttons and the dates
                this.preventFocus.set(true);
                this.initFocusableCell();
            } else {
                if (!this.$disabled() && this.overlay()) {
                    this.initFocusableCell();
                    if (this.numberOfMonths() === 1) {
                        if (this.contentViewChild() && this.contentViewChild()!.nativeElement) {
                            this.contentViewChild()!.nativeElement.style.width = getOuterWidth(this.el?.nativeElement) + 'px';
                        }
                    }
                }
            }
        });

        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    onInit() {
        const date = this.$defaultDate() || this.dates.now();
        this.createResponsiveStyle();
        this.currentMonth.set(date.getMonth());
        this.currentYear.set(date.getFullYear());
        this.yearOptions.set([]);

        this.createWeekDays();
        this.initTime(date);
        this.createMonths(this.currentMonth(), this.currentYear());
        this.ticksTo1970.set(((1970 - 1) * 365 + Math.floor(1970 / 4) - Math.floor(1970 / 100) + Math.floor(1970 / 400)) * 24 * 60 * 60 * 10000000);

        this.translationSubscription.set(
            this.config.translationObserver.subscribe(() => {
                this.createWeekDays();
                this.createMonths(this.currentMonth(), this.currentYear());
                this.cd.markForCheck();
            })
        );
    }

    readonly templates = contentChildren(PrimeTemplate);

    getTranslation(option: string) {
        return this.config.getTranslation(option);
    }

    populateYearOptions(start: number, end: number) {
        const yearOptions: number[] = [];

        for (let i = start; i <= end; i++) {
            yearOptions.push(i);
        }

        this.yearOptions.set(yearOptions);
    }

    createWeekDays() {
        const weekDays: string[] = [];
        let dayIndex = this.getFirstDateOfWeek();
        let dayLabels = this.dateNames().dayNamesMin;
        for (let i = 0; i < 7; i++) {
            weekDays.push(dayLabels[dayIndex]);
            dayIndex = dayIndex == 6 ? 0 : ++dayIndex;
        }
        this.weekDays.set(weekDays);
    }

    monthPickerValues() {
        let monthPickerValues: any[] = [];
        for (let i = 0; i <= 11; i++) {
            monthPickerValues.push(this.dateNames().monthNamesShort[i]);
        }

        return monthPickerValues;
    }

    yearPickerValues = computed(() => {
        let yearPickerValues: any[] = [];
        let base = <number>this.currentYear() - (<number>this.currentYear() % 10);
        for (let i = 0; i < 10; i++) {
            yearPickerValues.push(base + i);
        }

        return yearPickerValues;
    });

    createMonths(month: number, year: number) {
        const months: Month[] = [];
        for (let i = 0; i < this.numberOfMonths(); i++) {
            let m = month + i;
            let y = year;
            if (m > 11) {
                m = m % 12;
                y = year + Math.floor((month + i) / 12);
            }

            months.push(this.createMonth(m, y));
        }
        this.months.set(months);
    }

    getWeekNumber(date: Date) {
        let checkDate = new Date(date.getTime());
        if (this.startWeekFromFirstDayOfYear()) {
            let firstDayOfWeek: number = +this.getFirstDateOfWeek();
            checkDate.setDate(checkDate.getDate() + 6 + firstDayOfWeek - checkDate.getDay());
        } else {
            checkDate.setDate(checkDate.getDate() + 4 - (checkDate.getDay() || 7));
        }
        let time = checkDate.getTime();
        checkDate.setMonth(0);
        checkDate.setDate(1);
        return Math.floor(Math.round((time - checkDate.getTime()) / 86400000) / 7) + 1;
    }

    createMonth(month: number, year: number): Month {
        let dates = [];
        let firstDay = this.getFirstDayOfMonthIndex(month, year);
        let daysLength = this.getDaysCountInMonth(month, year);
        let prevMonthDaysLength = this.getDaysCountInPrevMonth(month, year);
        let dayNo = 1;
        let today = this.dates.now();
        let weekNumbers = [];
        let monthRows = Math.ceil((daysLength + firstDay) / 7);

        for (let i = 0; i < monthRows; i++) {
            let week: any[] = [];

            if (i == 0) {
                for (let j = prevMonthDaysLength - firstDay + 1; j <= prevMonthDaysLength; j++) {
                    let prev = this.getPreviousMonthAndYear(month, year);
                    week.push({
                        day: j,
                        month: prev.month,
                        year: prev.year,
                        otherMonth: true,
                        today: this.isToday(today, j, prev.month, prev.year),
                        selectable: this.isSelectable(j, prev.month, prev.year, true)
                    });
                }

                let remainingDaysLength = 7 - week.length;
                for (let j = 0; j < remainingDaysLength; j++) {
                    week.push({
                        day: dayNo,
                        month: month,
                        year: year,
                        today: this.isToday(today, dayNo, month, year),
                        selectable: this.isSelectable(dayNo, month, year, false)
                    });
                    dayNo++;
                }
            } else {
                for (let j = 0; j < 7; j++) {
                    if (dayNo > daysLength) {
                        let next = this.getNextMonthAndYear(month, year);
                        week.push({
                            day: dayNo - daysLength,
                            month: next.month,
                            year: next.year,
                            otherMonth: true,
                            today: this.isToday(today, dayNo - daysLength, next.month, next.year),
                            selectable: this.isSelectable(dayNo - daysLength, next.month, next.year, true)
                        });
                    } else {
                        week.push({
                            day: dayNo,
                            month: month,
                            year: year,
                            today: this.isToday(today, dayNo, month, year),
                            selectable: this.isSelectable(dayNo, month, year, false)
                        });
                    }

                    dayNo++;
                }
            }

            if (this.showWeek()) {
                // an ISO week is the one of its Thursday, so number the row by the Thursday it contains
                let weekDay = this.startWeekFromFirstDayOfYear() ? week[0] : week[(11 - +this.getFirstDateOfWeek()) % 7];
                (weekNumbers as any[]).push(this.getWeekNumber(new Date(weekDay.year, weekDay.month, weekDay.day)));
            }

            (dates as any[]).push(week);
        }

        return {
            month: month,
            year: year,
            dates: <any>dates,
            weekNumbers: weekNumbers
        };
    }

    initTime(date: Date) {
        this.pm.set(date.getHours() > 11);

        if (this.showTime()) {
            this.currentMinute.set(date.getMinutes());
            this.currentSecond.set(this.showSeconds() ? date.getSeconds() : 0);
            this.setCurrentHourPM(date.getHours());
        } else if (this.timeOnly()) {
            this.currentMinute.set(0);
            this.currentHour.set(0);
            this.currentSecond.set(0);
        }
    }

    navBackward(event: any) {
        if (this.$disabled()) {
            event.preventDefault();
            return;
        }

        this.isMonthNavigate.set(true);

        if (this.currentView() === 'month') {
            this.decrementYear();
            setTimeout(() => {
                this.updateFocus();
            }, 1);
        } else if (this.currentView() === 'year') {
            this.decrementDecade();
            setTimeout(() => {
                this.updateFocus();
            }, 1);
        } else {
            if (this.currentMonth() === 0) {
                this.currentMonth.set(11);
                this.decrementYear();
            } else {
                this.currentMonth.update((v) => v - 1);
            }

            this.onMonthChange.emit({ month: this.currentMonth() + 1, year: this.currentYear() });
            this.createMonths(this.currentMonth(), this.currentYear());
            this.realignOverlay();
            if (this.navigationState()) {
                // keyboard or button navigation: move the focus and the tabbable cell to the rendered month
                setTimeout(() => this.updateFocus(), 1);
            }
        }
    }

    navForward(event: any) {
        if (this.$disabled()) {
            event.preventDefault();
            return;
        }

        this.isMonthNavigate.set(true);

        if (this.currentView() === 'month') {
            this.incrementYear();
            setTimeout(() => {
                this.updateFocus();
            }, 1);
        } else if (this.currentView() === 'year') {
            this.incrementDecade();
            setTimeout(() => {
                this.updateFocus();
            }, 1);
        } else {
            if (this.currentMonth() === 11) {
                this.currentMonth.set(0);
                this.incrementYear();
            } else {
                this.currentMonth.update((v) => v + 1);
            }

            this.onMonthChange.emit({ month: this.currentMonth() + 1, year: this.currentYear() });
            this.createMonths(this.currentMonth(), this.currentYear());
            this.realignOverlay();
            if (this.navigationState()) {
                // keyboard or button navigation: move the focus and the tabbable cell to the rendered month
                setTimeout(() => this.updateFocus(), 1);
            }
        }
    }

    decrementYear() {
        this.currentYear.update((v) => v - 1);
        let _yearOptions = <number[]>this.yearOptions();

        if (this.currentYear() < _yearOptions[0]) {
            let difference = _yearOptions[_yearOptions.length - 1] - _yearOptions[0];
            this.populateYearOptions(_yearOptions[0] - difference, _yearOptions[_yearOptions.length - 1] - difference);
        }
    }

    decrementDecade() {
        this.currentYear.set(this.currentYear() - 10);
    }

    incrementDecade() {
        this.currentYear.set(this.currentYear() + 10);
    }

    incrementYear() {
        this.currentYear.update((v) => v + 1);
        let _yearOptions = <number[]>this.yearOptions();

        if (this.currentYear() > _yearOptions[_yearOptions.length - 1]) {
            let difference = _yearOptions[_yearOptions.length - 1] - _yearOptions[0];
            this.populateYearOptions(_yearOptions[0] + difference, _yearOptions[_yearOptions.length - 1] + difference);
        }
    }

    switchToMonthView(event: Event) {
        this.setCurrentView('month');
        event.preventDefault();
    }

    switchToYearView(event: Event) {
        this.setCurrentView('year');
        event.preventDefault();
    }

    onDateSelect(event: Event, dateMeta: any) {
        if (this.$disabled() || !dateMeta.selectable) {
            event.preventDefault();
            return;
        }

        if (this.isMultipleSelection() && this.isSelected(dateMeta)) {
            this.value.set(
                this.value().filter((date: Date, i: number) => {
                    return !this.isDateEquals(date, dateMeta);
                })
            );
            if (this.value().length === 0) {
                this.value.set(null);
            }
            this.updateModel(this.value());
        } else {
            if (this.shouldSelectDate(dateMeta)) {
                this.selectDate(dateMeta);
            }
        }

        if (this.hideOnDateTimeSelect() && (this.isSingleSelection() || (this.isRangeSelection() && this.value()[1]))) {
            setTimeout(() => {
                event.preventDefault();
                this.hideOverlay();

                if (this.mask()) {
                    this.disableModality();
                }
            }, 150);
        }

        this.updateInputfield();
        event.preventDefault();
    }

    shouldSelectDate(dateMeta: any) {
        if (this.isMultipleSelection()) return this.maxDateCount() != null ? this.maxDateCount()! > (this.value() ? this.value().length : 0) : true;
        else return true;
    }

    onMonthSelect(event: Event, index: number) {
        if (this.view() === 'month') {
            this.onDateSelect(event, { year: this.currentYear(), month: index, day: 1, selectable: true });
        } else {
            this.currentMonth.set(index);
            this.createMonths(this.currentMonth(), this.currentYear());
            this.setCurrentView('date');
            this.onMonthChange.emit({ month: this.currentMonth() + 1, year: this.currentYear() });
        }
    }

    onYearSelect(event: Event, year: number) {
        if (this.view() === 'year') {
            this.onDateSelect(event, { year: year, month: 0, day: 1, selectable: true });
        } else {
            this.currentYear.set(year);
            this.setCurrentView('month');
            this.onYearChange.emit({ month: this.currentMonth() + 1, year: this.currentYear() });
        }
    }

    updateInputfield() {
        let formattedValue = '';

        if (this.value()) {
            if (this.isSingleSelection()) {
                formattedValue = this.formatDateTime(this.value());
            } else if (this.isMultipleSelection()) {
                for (let i = 0; i < this.value().length; i++) {
                    let dateAsString = this.formatDateTime(this.value()[i]);
                    formattedValue += dateAsString;
                    if (i !== this.value().length - 1) {
                        formattedValue += this.multipleSeparator() + ' ';
                    }
                }
            } else if (this.isRangeSelection()) {
                if (this.value() && this.value().length) {
                    let startDate = this.value()[0];
                    let endDate = this.value()[1];

                    formattedValue = this.formatDateTime(startDate);
                    if (endDate) {
                        formattedValue += ' ' + this.rangeSeparator() + ' ' + this.formatDateTime(endDate);
                    }
                }
            }
        }

        this.writeModelValue(formattedValue);

        this.inputFieldValue.set(formattedValue);

        const inputfieldViewChild = this.inputfieldViewChild();
        if (inputfieldViewChild && inputfieldViewChild.nativeElement) {
            inputfieldViewChild.nativeElement.value = this.inputFieldValue();
        }
    }

    inputFieldValue = signal<Nullable<string>>(null);

    formatDateTime(date: any) {
        let formattedValue = this.keepInvalid() ? date : null;
        const isDateValid = this.isValidDateForTimeConstraints(date);

        if (this.isValidDate(date)) {
            if (this.timeOnly()) {
                formattedValue = this.formatTime(date);
            } else {
                formattedValue = this.formatDate(date, this.getDateFormat());
                if (this.showTime()) {
                    formattedValue += ' ' + this.formatTime(date);
                }
            }
        } else if (this.dataType() === 'string') {
            formattedValue = date;
        }
        formattedValue = isDateValid ? formattedValue : '';
        return formattedValue;
    }

    formatDateMetaToDate(dateMeta: any): Date {
        return new Date(dateMeta.year, dateMeta.month, dateMeta.day);
    }

    // the same day of another month, or its last day when that month is shorter
    private addMonths(date: Date, months: number): Date {
        const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
        target.setDate(Math.min(date.getDate(), this.getDaysCountInMonth(target.getMonth(), target.getFullYear())));
        return target;
    }

    formatDateKey(date: Date): string {
        return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    }

    setCurrentHourPM(hours: number) {
        if (this.hourFormat() == '12') {
            this.pm.set(hours > 11);
            if (hours >= 12) {
                this.currentHour.set(hours == 12 ? 12 : hours - 12);
            } else {
                this.currentHour.set(hours == 0 ? 12 : hours);
            }
        } else {
            this.currentHour.set(hours);
        }
    }

    private dateViewPanelWidth: string | null = null;

    setCurrentView(currentView: DatePickerTypeView) {
        const panel = this.inline() ? null : this.contentViewChild()?.nativeElement;
        if (panel) {
            if (this.currentView() === 'date' && currentView !== 'date') {
                // the month and year cells are laid out inline: they would stretch the positioned panel to their max-content width
                // and move it away from the input, so keep the width of the date view
                this.dateViewPanelWidth = panel.style.width;
                panel.style.width = panel.offsetWidth + 'px';
            } else if (currentView === 'date' && this.dateViewPanelWidth !== null) {
                panel.style.width = this.dateViewPanelWidth;
                this.dateViewPanelWidth = null;
            }
        }
        this.currentView.set(currentView);
        this.cd.detectChanges();
        this.alignOverlay();
    }

    selectDate(dateMeta: any) {
        let date = this.formatDateMetaToDate(dateMeta);

        if (this.showTime()) {
            if (this.hourFormat() == '12') {
                if (this.currentHour() === 12) date.setHours(this.pm() ? 12 : 0);
                else date.setHours(this.pm() ? <number>this.currentHour() + 12 : <number>this.currentHour());
            } else {
                date.setHours(<number>this.currentHour());
            }

            date.setMinutes(<number>this.currentMinute());
            date.setSeconds(<number>this.currentSecond());
        }

        if (this.$minDate() && this.$minDate()! > date) {
            date = this.$minDate()!;
            this.setCurrentHourPM(date.getHours());
            this.currentMinute.set(date.getMinutes());
            this.currentSecond.set(date.getSeconds());
        }

        if (this.$maxDate() && this.$maxDate()! < date) {
            date = this.$maxDate()!;
            this.setCurrentHourPM(date.getHours());
            this.currentMinute.set(date.getMinutes());
            this.currentSecond.set(date.getSeconds());
        }

        if (this.isSingleSelection()) {
            this.updateModel(date);
        } else if (this.isMultipleSelection()) {
            this.updateModel(this.value() ? [...this.value(), date] : [date]);
        } else if (this.isRangeSelection()) {
            if (this.value() && this.value().length) {
                let startDate = this.value()[0];
                let endDate = this.value()[1];

                if (!endDate && date.getTime() >= startDate.getTime()) {
                    endDate = date;
                } else {
                    startDate = date;
                    endDate = null;
                }

                this.updateModel([startDate, endDate]);
            } else {
                this.updateModel([date, null]);
            }
        }

        this.onSelect.emit(this.dates.write(date));
    }

    updateModel(value: any) {
        this.value.set(value);

        if (this.dataType() == 'date') {
            // the internal value holds wall clock dates of the display zone: the model gets the values of the DateAdapter
            const modelValue = this.dates.writeValue(this.value());
            this.writeModelValue(modelValue);
            this.onModelChange(modelValue);
        } else if (this.dataType() == 'string') {
            if (this.isSingleSelection()) {
                this.onModelChange(this.formatDateTime(this.value()));
            } else {
                let stringArrValue: any[] | null = null;
                if (Array.isArray(this.value())) {
                    stringArrValue = this.value().map((date: Date) => this.formatDateTime(date));
                }
                this.writeModelValue(stringArrValue);
                this.onModelChange(stringArrValue);
            }
        }

        if (this.inline()) {
            // An inline datepicker has no input to blur, so a user change is what marks it touched
            this.onModelTouched();
        }
    }

    getFirstDayOfMonthIndex(month: number, year: number) {
        let day = new Date();
        day.setDate(1);
        day.setMonth(month);
        day.setFullYear(year);

        let dayIndex = day.getDay() + this.getSundayIndex();
        return dayIndex >= 7 ? dayIndex - 7 : dayIndex;
    }

    getDaysCountInMonth(month: number, year: number) {
        return 32 - this.daylightSavingAdjust(new Date(year, month, 32)).getDate();
    }

    getDaysCountInPrevMonth(month: number, year: number) {
        let prev = this.getPreviousMonthAndYear(month, year);
        return this.getDaysCountInMonth(prev.month, prev.year);
    }

    getPreviousMonthAndYear(month: number, year: number) {
        let m, y;

        if (month === 0) {
            m = 11;
            y = year - 1;
        } else {
            m = month - 1;
            y = year;
        }

        return { month: m, year: y };
    }

    getNextMonthAndYear(month: number, year: number) {
        let m, y;

        if (month === 11) {
            m = 0;
            y = year + 1;
        } else {
            m = month + 1;
            y = year;
        }

        return { month: m, year: y };
    }

    getSundayIndex() {
        let firstDayOfWeek = this.getFirstDateOfWeek();

        return firstDayOfWeek > 0 ? 7 - firstDayOfWeek : 0;
    }

    isSelected(dateMeta: any): boolean | undefined {
        if (this.value()) {
            if (this.isSingleSelection()) {
                return this.isDateEquals(this.value(), dateMeta);
            } else if (this.isMultipleSelection()) {
                let selected = false;
                for (let date of this.value()) {
                    selected = this.isDateEquals(date, dateMeta);
                    if (selected) {
                        break;
                    }
                }

                return selected;
            } else if (this.isRangeSelection()) {
                if (this.value()[1]) return this.isDateEquals(this.value()[0], dateMeta) || this.isDateEquals(this.value()[1], dateMeta) || this.isDateBetween(this.value()[0], this.value()[1], dateMeta);
                else return this.isDateEquals(this.value()[0], dateMeta);
            }
        } else {
            return false;
        }
    }

    isComparable = computed(() => {
        return this.value() != null && typeof this.value() !== 'string';
    });

    isMonthSelected(month) {
        if (!this.isComparable()) return false;

        if (this.isMultipleSelection()) {
            return this.value().some((currentValue) => currentValue.getMonth() === month && currentValue.getFullYear() === this.currentYear());
        } else if (this.isRangeSelection()) {
            if (!this.value()[1]) {
                return this.value()[0]?.getFullYear() === this.currentYear() && this.value()[0]?.getMonth() === month;
            } else {
                const currentDate = new Date(this.currentYear(), month, 1);
                const startDate = new Date(this.value()[0].getFullYear(), this.value()[0].getMonth(), 1);
                const endDate = new Date(this.value()[1].getFullYear(), this.value()[1].getMonth(), 1);

                return currentDate >= startDate && currentDate <= endDate;
            }
        } else {
            return this.value().getMonth() === month && this.value().getFullYear() === this.currentYear();
        }
    }

    isMonthDisabled(month: number, year?: number) {
        const yearToCheck = year ?? this.currentYear();

        for (let day = 1; day < this.getDaysCountInMonth(month, yearToCheck) + 1; day++) {
            if (this.isSelectable(day, month, yearToCheck, false)) {
                return false;
            }
        }
        return true;
    }

    isYearDisabled(year: number) {
        return Array(12)
            .fill(0)
            .every((v, month) => this.isMonthDisabled(month, year));
    }

    isYearSelected(year: number) {
        if (this.isComparable()) {
            if (this.isRangeSelection() && this.value()[1]) {
                // like isMonthSelected, a complete range highlights every year it spans
                return this.value()[0]?.getFullYear() <= year && year <= this.value()[1].getFullYear();
            }

            let value = this.isRangeSelection() ? this.value()[0] : this.value();

            return !this.isMultipleSelection() ? value?.getFullYear() === year : false;
        }

        return false;
    }

    isDateEquals(value: any, dateMeta: any) {
        if (value && isDate(value)) return value.getDate() === dateMeta.day && value.getMonth() === dateMeta.month && value.getFullYear() === dateMeta.year;
        else return false;
    }

    isDateBetween(start: Date, end: Date, dateMeta: any) {
        let between: boolean = false;
        if (isDate(start) && isDate(end)) {
            let date: Date = this.formatDateMetaToDate(dateMeta);
            return start.getTime() <= date.getTime() && end.getTime() >= date.getTime();
        }

        return between;
    }

    isSingleSelection = computed<boolean>(() => {
        return this.selectionMode() === 'single';
    });

    isRangeSelection = computed<boolean>(() => {
        return this.selectionMode() === 'range';
    });

    isMultipleSelection = computed<boolean>(() => {
        return this.selectionMode() === 'multiple';
    });

    isToday(today: Date, day: number, month: number, year: number): boolean {
        return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
    }

    isSelectable(day: any, month: any, year: any, otherMonth: any): boolean {
        let validMin = true;
        let validMax = true;
        let validDate = true;
        let validDay = true;

        if (otherMonth && !this.selectOtherMonths()) {
            return false;
        }

        if (this.$minDate()) {
            if (this.$minDate()!.getFullYear() > year) {
                validMin = false;
            } else if (this.$minDate()!.getFullYear() === year && this.currentView() != 'year') {
                if (this.$minDate()!.getMonth() > month) {
                    validMin = false;
                } else if (this.$minDate()!.getMonth() === month) {
                    if (this.$minDate()!.getDate() > day) {
                        validMin = false;
                    }
                }
            }
        }

        if (this.$maxDate()) {
            if (this.$maxDate()!.getFullYear() < year) {
                validMax = false;
            } else if (this.$maxDate()!.getFullYear() === year) {
                if (this.$maxDate()!.getMonth() < month) {
                    validMax = false;
                } else if (this.$maxDate()!.getMonth() === month) {
                    if (this.$maxDate()!.getDate() < day) {
                        validMax = false;
                    }
                }
            }
        }

        if (this.$disabledDates()) {
            validDate = !this.isDateDisabled(day, month, year);
        }

        if (this.disabledDays()) {
            validDay = !this.isDayDisabled(day, month, year);
        }

        return validMin && validMax && validDate && validDay;
    }

    isDateDisabled(day: number, month: number, year: number): boolean {
        if (this.$disabledDates()) {
            for (let disabledDate of this.$disabledDates()!) {
                if (disabledDate.getFullYear() === year && disabledDate.getMonth() === month && disabledDate.getDate() === day) {
                    return true;
                }
            }
        }

        return false;
    }

    isDayDisabled(day: number, month: number, year: number): boolean {
        if (this.disabledDays()) {
            let weekday = new Date(year, month, day);
            let weekdayNumber = weekday.getDay();
            return this.disabledDays()!.indexOf(weekdayNumber) !== -1;
        }
        return false;
    }

    onInputFocus(event: Event) {
        this.focus.set(true);
        if (this.showOnFocus()) {
            this.showOverlay();
        }
        this.onFocus.emit(event);
    }

    onInputClick() {
        if (this.showOnFocus() && !this.overlayVisible()) {
            this.showOverlay();
        }
    }

    onInputBlur(event: Event) {
        this.focus.set(false);
        this.onBlur.emit(event);
        if (!this.keepInvalid()) {
            this.updateInputfield();
        }
        this.onModelTouched();
    }

    onButtonClick(event: Event, inputfield: any = this.inputfieldViewChild()?.nativeElement) {
        if (this.$disabled()) {
            return;
        }

        if (!this.overlayVisible()) {
            inputfield.focus();
            this.showOverlay();
        } else {
            this.hideOverlay();
        }
    }

    clear() {
        this.value.set(null);
        this.inputFieldValue.set(null);
        this.writeModelValue(this.value());
        this.onModelChange(this.value());
        this.updateInputfield();
        this.onClear.emit(undefined);
    }

    onOverlayClick(event: Event) {
        this.overlayService.add({
            originalEvent: event,
            target: this.el.nativeElement
        });
    }

    getMonthName(index: number) {
        return this.dateNames().monthNames[index];
    }

    getYear(month: any) {
        return this.currentView() === 'month' ? this.currentYear() : month.year;
    }

    switchViewButtonDisabled = computed(() => {
        return this.numberOfMonths() > 1 || this.$disabled();
    });

    onPrevButtonClick(event: Event) {
        this.navigationState.set({ backward: true, button: true });
        this.navBackward(event);
    }

    onNextButtonClick(event: Event) {
        this.navigationState.set({ backward: false, button: true });
        this.navForward(event);
    }

    onContainerButtonKeydown(event: KeyboardEvent) {
        switch (event.which) {
            //tab
            case 9:
                if (!this.inline()) {
                    this.trapFocus(event);
                }
                if (this.inline()) {
                    const headerElements = findSingle(this.el?.nativeElement, '.p-datepicker-header');
                    const element = event.target;
                    if (this.timeOnly()) {
                        return;
                    } else {
                        if (element == headerElements?.children[(headerElements?.children?.length ?? 0) - 1]) {
                            this.initFocusableCell();
                        }
                    }
                }
                break;

            //escape
            case 27:
                this.inputfieldViewChild()?.nativeElement.focus();
                this.overlayVisible.set(false);
                event.preventDefault();
                break;

            default:
                //Noop
                break;
        }
    }

    onInputKeydown(event: any) {
        this.isKeydown.set(true);
        if (event.keyCode === 40 && this.contentViewChild()) {
            this.trapFocus(event);
        } else if (event.keyCode === 27) {
            if (this.overlayVisible()) {
                this.inputfieldViewChild()?.nativeElement.focus();
                this.overlayVisible.set(false);
                event.preventDefault();
            }
        } else if (event.keyCode === 13) {
            if (this.overlayVisible()) {
                this.overlayVisible.set(false);
                event.preventDefault();
            }
        } else if (event.keyCode === 9 && this.contentViewChild()) {
            getFocusableElements(this.contentViewChild()!.nativeElement).forEach((el: any) => (el.tabIndex = '-1'));
            if (this.overlayVisible()) {
                this.overlayVisible.set(false);
            }
        }
    }

    /** The key code of a grid keydown, with the left and right arrows swapped in RTL where the grids are mirrored. */
    private logicalWhich(event: KeyboardEvent): number {
        const which = event.which;

        if (which !== 37 && which !== 39) return which;

        return logicalArrowKey(which === 37 ? 'ArrowLeft' : 'ArrowRight', event.target as Element) === 'ArrowLeft' ? 37 : 39;
    }

    onDateCellKeydown(event: any, dateMeta: any, groupIndex: number) {
        const cellContent = event.currentTarget;
        const cell = cellContent.parentElement;
        const currentDate = this.formatDateMetaToDate(dateMeta);
        switch (this.logicalWhich(event)) {
            //down arrow
            case 40: {
                cellContent.tabIndex = '-1';
                let cellIndex = getIndex(cell);
                let nextRow = cell.parentElement.nextElementSibling;
                if (nextRow) {
                    let focusCell = nextRow.children[cellIndex].children[0];
                    if (hasClass(focusCell, 'p-disabled')) {
                        this.navigationState.set({ backward: false });
                        this.navForward(event);
                    } else {
                        nextRow.children[cellIndex].children[0].tabIndex = '0';
                        nextRow.children[cellIndex].children[0].focus();
                    }
                } else {
                    this.navigationState.set({ backward: false });
                    this.navForward(event);
                }
                event.preventDefault();
                break;
            }

            //up arrow
            case 38: {
                cellContent.tabIndex = '-1';
                let cellIndex = getIndex(cell);
                let prevRow = cell.parentElement.previousElementSibling;
                if (prevRow) {
                    let focusCell = prevRow.children[cellIndex].children[0];
                    if (hasClass(focusCell, 'p-disabled')) {
                        this.navigationState.set({ backward: true });
                        this.navBackward(event);
                    } else {
                        focusCell.tabIndex = '0';
                        focusCell.focus();
                    }
                } else {
                    this.navigationState.set({ backward: true });
                    this.navBackward(event);
                }
                event.preventDefault();
                break;
            }

            //left arrow
            case 37: {
                cellContent.tabIndex = '-1';
                let prevCell = cell.previousElementSibling;
                if (!prevCell || hasClass(prevCell, 'p-datepicker-weeknumber')) {
                    // first day of the week row: the previous day ends the previous row
                    prevCell = cell.parentElement.previousElementSibling?.lastElementChild;
                }
                if (prevCell) {
                    let focusCell = prevCell.children[0];
                    if (!focusCell || hasClass(focusCell, 'p-disabled') || hasClass(focusCell.parentElement, 'p-datepicker-weeknumber')) {
                        this.navigateToMonth(true, groupIndex);
                    } else {
                        focusCell.tabIndex = '0';
                        focusCell.focus();
                    }
                } else {
                    this.navigateToMonth(true, groupIndex);
                }
                event.preventDefault();
                break;
            }

            //right arrow
            case 39: {
                cellContent.tabIndex = '-1';
                let nextCell = cell.nextElementSibling;
                if (!nextCell) {
                    // last day of the week row: the next day starts the next row
                    const nextRow = cell.parentElement.nextElementSibling;
                    nextCell = nextRow && Array.from(nextRow.children).find((rowCell: any) => !hasClass(rowCell, 'p-datepicker-weeknumber'));
                }
                if (nextCell) {
                    let focusCell = nextCell.children[0];
                    if (!focusCell || hasClass(focusCell, 'p-disabled')) {
                        this.navigateToMonth(false, groupIndex);
                    } else {
                        focusCell.tabIndex = '0';
                        focusCell.focus();
                    }
                } else {
                    this.navigateToMonth(false, groupIndex);
                }
                event.preventDefault();
                break;
            }

            //enter
            //space
            case 13:
            case 32: {
                this.onDateSelect(event, dateMeta);
                event.preventDefault();
                break;
            }

            //escape
            case 27: {
                this.inputfieldViewChild()?.nativeElement.focus();
                this.overlayVisible.set(false);
                event.preventDefault();
                break;
            }

            //tab
            case 9: {
                if (!this.inline()) {
                    this.trapFocus(event);
                }
                break;
            }

            // page up (shift: previous year)
            case 33: {
                cellContent.tabIndex = '-1';
                const dateToFocus = this.addMonths(currentDate, event.shiftKey ? -12 : -1);
                const focusKey = `span[data-date='${this.formatDateKey(dateToFocus)}']:not(.p-disabled):not(.p-ink)`;
                if (event.shiftKey) this.navigateToYear(true, focusKey);
                else this.navigateToMonth(true, groupIndex, focusKey);
                event.preventDefault();
                break;
            }

            // page down (shift: next year)
            case 34: {
                cellContent.tabIndex = '-1';
                const dateToFocus = this.addMonths(currentDate, event.shiftKey ? 12 : 1);
                const focusKey = `span[data-date='${this.formatDateKey(dateToFocus)}']:not(.p-disabled):not(.p-ink)`;
                if (event.shiftKey) this.navigateToYear(false, focusKey);
                else this.navigateToMonth(false, groupIndex, focusKey);
                event.preventDefault();
                break;
            }

            //home: first day of the week row
            //end: last day of the week row
            case 36:
            case 35: {
                const weekDayCells = Array.from<any>(cell.parentElement.children)
                    .filter((rowCell) => !hasClass(rowCell, 'p-datepicker-weeknumber'))
                    .map((rowCell) => rowCell.children[0])
                    .filter((dayCell) => dayCell && !hasClass(dayCell, 'p-disabled'));
                const focusCell = event.which === 36 ? weekDayCells[0] : weekDayCells[weekDayCells.length - 1];
                if (focusCell) {
                    cellContent.tabIndex = '-1';
                    focusCell.tabIndex = '0';
                    focusCell.focus();
                }
                event.preventDefault();
                break;
            }

            default:
                //no op
                break;
        }
    }

    onMonthCellKeydown(event: any, index: number) {
        const cell = event.currentTarget;
        switch (this.logicalWhich(event)) {
            //arrows
            case 38:
            case 40: {
                cell.tabIndex = '-1';
                let cells = cell.parentElement.children;
                let cellIndex = getIndex(cell);
                let nextCell = cells[event.which === 40 ? cellIndex + 3 : cellIndex - 3];
                if (nextCell) {
                    nextCell.tabIndex = '0';
                    nextCell.focus();
                }
                event.preventDefault();
                break;
            }

            //left arrow
            case 37: {
                cell.tabIndex = '-1';
                let prevCell = cell.previousElementSibling;
                if (prevCell) {
                    prevCell.tabIndex = '0';
                    prevCell.focus();
                } else {
                    this.navigationState.set({ backward: true });
                    this.navBackward(event);
                }

                event.preventDefault();
                break;
            }

            //right arrow
            case 39: {
                cell.tabIndex = '-1';
                let nextCell = cell.nextElementSibling;
                if (nextCell) {
                    nextCell.tabIndex = '0';
                    nextCell.focus();
                } else {
                    this.navigationState.set({ backward: false });
                    this.navForward(event);
                }

                event.preventDefault();
                break;
            }

            //enter
            //space
            case 13:
            case 32: {
                this.onMonthSelect(event, index);
                event.preventDefault();
                break;
            }

            //page up: previous year
            //page down: next year
            case 33:
            case 34: {
                cell.tabIndex = '-1';
                this.navigationState.set({ backward: event.which === 33 });
                if (event.which === 33) this.navBackward(event);
                else this.navForward(event);
                event.preventDefault();
                break;
            }

            //escape
            case 27: {
                this.inputfieldViewChild()?.nativeElement.focus();
                this.overlayVisible.set(false);
                event.preventDefault();
                break;
            }

            //tab
            case 9: {
                if (!this.inline()) {
                    this.trapFocus(event);
                }
                break;
            }

            default:
                //no op
                break;
        }
    }

    onYearCellKeydown(event: any, index: number) {
        const cell = event.currentTarget;

        switch (this.logicalWhich(event)) {
            //arrows
            case 38:
            case 40: {
                cell.tabIndex = '-1';
                let cells = cell.parentElement.children;
                let cellIndex = getIndex(cell);
                let nextCell = cells[event.which === 40 ? cellIndex + 2 : cellIndex - 2];
                if (nextCell) {
                    nextCell.tabIndex = '0';
                    nextCell.focus();
                }
                event.preventDefault();
                break;
            }

            //left arrow
            case 37: {
                cell.tabIndex = '-1';
                let prevCell = cell.previousElementSibling;
                if (prevCell) {
                    prevCell.tabIndex = '0';
                    prevCell.focus();
                } else {
                    this.navigationState.set({ backward: true });
                    this.navBackward(event);
                }

                event.preventDefault();
                break;
            }

            //right arrow
            case 39: {
                cell.tabIndex = '-1';
                let nextCell = cell.nextElementSibling;
                if (nextCell) {
                    nextCell.tabIndex = '0';
                    nextCell.focus();
                } else {
                    this.navigationState.set({ backward: false });
                    this.navForward(event);
                }

                event.preventDefault();
                break;
            }

            //enter
            //space
            case 13:
            case 32: {
                this.onYearSelect(event, index);
                event.preventDefault();
                break;
            }

            //page up: previous decade
            //page down: next decade
            case 33:
            case 34: {
                cell.tabIndex = '-1';
                this.navigationState.set({ backward: event.which === 33 });
                if (event.which === 33) this.navBackward(event);
                else this.navForward(event);
                event.preventDefault();
                break;
            }

            //escape
            case 27: {
                this.inputfieldViewChild()?.nativeElement.focus();
                this.overlayVisible.set(false);
                event.preventDefault();
                break;
            }

            //tab
            case 9: {
                this.trapFocus(event);
                break;
            }

            default:
                //no op
                break;
        }
    }

    navigateToMonth(prev: boolean, groupIndex: number, focusKey?: string) {
        if (prev) {
            if (this.numberOfMonths() === 1 || groupIndex === 0) {
                this.navigationState.set({ backward: true });
                this._focusKey.set(focusKey);
                this.navBackward(event);
            } else {
                let prevMonthContainer = this.contentViewChild()!.nativeElement.children[groupIndex - 1];
                if (focusKey) {
                    const firstDayCell = <any>findSingle(prevMonthContainer, focusKey);
                    firstDayCell.tabIndex = '0';
                    firstDayCell.focus();
                } else {
                    let cells = <any>find(prevMonthContainer, '.p-datepicker-calendar td span:not(.p-disabled):not(.p-ink)');
                    let focusCell = cells[cells.length - 1];
                    focusCell.tabIndex = '0';
                    focusCell.focus();
                }
            }
        } else {
            if (this.numberOfMonths() === 1 || groupIndex === this.numberOfMonths() - 1) {
                this.navigationState.set({ backward: false });
                this._focusKey.set(focusKey);
                this.navForward(event);
            } else {
                let nextMonthContainer = this.contentViewChild()!.nativeElement.children[groupIndex + 1];
                if (focusKey) {
                    const firstDayCell = <any>findSingle(nextMonthContainer, focusKey);
                    firstDayCell.tabIndex = '0';
                    firstDayCell.focus();
                } else {
                    let focusCell = <any>findSingle(nextMonthContainer, '.p-datepicker-calendar td span:not(.p-disabled):not(.p-ink)');
                    focusCell.tabIndex = '0';
                    focusCell.focus();
                }
            }
        }
    }

    navigateToYear(prev: boolean, focusKey: string) {
        this.navigationState.set({ backward: prev });
        this._focusKey.set(focusKey);
        this.isMonthNavigate.set(true);

        if (prev) this.decrementYear();
        else this.incrementYear();

        this.onMonthChange.emit({ month: this.currentMonth() + 1, year: this.currentYear() });
        this.createMonths(this.currentMonth(), this.currentYear());
        setTimeout(() => this.updateFocus(), 1);
    }

    updateFocus() {
        let cell;

        if (this.navigationState()) {
            if (this.navigationState()!.button) {
                this.initFocusableCell();

                if (this.navigationState()!.backward) (findSingle(this.contentViewChild()!.nativeElement, '.p-datepicker-prev-button') as any).focus();
                else (findSingle(this.contentViewChild()!.nativeElement, '.p-datepicker-next-button') as any).focus();
            } else {
                if (this.navigationState()!.backward) {
                    let cells;

                    if (this.currentView() === 'month') {
                        cells = find(this.contentViewChild()!.nativeElement, '.p-datepicker-month-view .p-datepicker-month:not(.p-disabled)');
                    } else if (this.currentView() === 'year') {
                        cells = find(this.contentViewChild()!.nativeElement, '.p-datepicker-year-view .p-datepicker-year:not(.p-disabled)');
                    } else {
                        cells = find(this.contentViewChild()!.nativeElement, this._focusKey() || '.p-datepicker-calendar td span:not(.p-disabled):not(.p-ink)');
                    }

                    if (cells && cells.length > 0) {
                        cell = cells[cells.length - 1];
                    }
                } else {
                    if (this.currentView() === 'month') {
                        cell = findSingle(this.contentViewChild()!.nativeElement, '.p-datepicker-month-view .p-datepicker-month:not(.p-disabled)');
                    } else if (this.currentView() === 'year') {
                        cell = findSingle(this.contentViewChild()!.nativeElement, '.p-datepicker-year-view .p-datepicker-year:not(.p-disabled)');
                    } else {
                        cell = findSingle(this.contentViewChild()!.nativeElement, this._focusKey() || '.p-datepicker-calendar td span:not(.p-disabled):not(.p-ink)');
                    }
                }

                if (cell) {
                    cell.tabIndex = '0';
                    cell.focus();
                }
            }

            this.navigationState.set(null);
            this._focusKey.set(null);
        } else {
            this.initFocusableCell();
        }
    }

    initFocusableCell() {
        const contentEl = this.contentViewChild()?.nativeElement;
        let cell!: any;

        if (this.currentView() === 'month') {
            let cells = find(contentEl, '.p-datepicker-month-view .p-datepicker-month:not(.p-disabled)');
            let selectedCell = <any>findSingle(contentEl, '.p-datepicker-month-view .p-datepicker-month.p-highlight');
            cells.forEach((cell: any) => (cell.tabIndex = -1));
            cell = selectedCell || cells[0];

            if (cells.length === 0) {
                let disabledCells = find(contentEl, '.p-datepicker-month-view .p-datepicker-month.p-disabled[tabindex = "0"]');
                disabledCells.forEach((cell: any) => (cell.tabIndex = -1));
            }
        } else if (this.currentView() === 'year') {
            let cells = find(contentEl, '.p-datepicker-year-view .p-datepicker-year:not(.p-disabled)');
            let selectedCell = findSingle(contentEl, '.p-datepicker-year-view .p-datepicker-year.p-highlight');
            cells.forEach((cell: any) => (cell.tabIndex = -1));
            cell = selectedCell || cells[0];

            if (cells.length === 0) {
                let disabledCells = find(contentEl, '.p-datepicker-year-view .p-datepicker-year.p-disabled[tabindex = "0"]');
                disabledCells.forEach((cell: any) => (cell.tabIndex = -1));
            }
        } else {
            cell = findSingle(contentEl, 'span.p-highlight');
            if (!cell) {
                let todayCell = findSingle(contentEl, 'td.p-datepicker-today span:not(.p-disabled):not(.p-ink)');
                if (todayCell) cell = todayCell;
                else cell = findSingle(contentEl, '.p-datepicker-calendar td span:not(.p-disabled):not(.p-ink)');
            }
        }

        if (cell) {
            cell.tabIndex = '0';

            if (!this.preventFocus() && (!this.navigationState() || !this.navigationState()!.button)) {
                setTimeout(() => {
                    if (!this.$disabled()) {
                        cell.focus();
                    }
                }, 1);
            }

            this.preventFocus.set(false);
        }
    }

    trapFocus(event: any) {
        let focusableElements = <any>getFocusableElements(this.contentViewChild()!.nativeElement);

        if (focusableElements && focusableElements.length > 0) {
            if (!focusableElements[0].ownerDocument.activeElement) {
                focusableElements[0].focus();
            } else {
                let focusedIndex = focusableElements.indexOf(focusableElements[0].ownerDocument.activeElement);

                if (event.shiftKey) {
                    if (focusedIndex == -1 || focusedIndex === 0) {
                        if (this.focusTrap()) {
                            focusableElements[focusableElements.length - 1].focus();
                        } else {
                            if (focusedIndex === -1) return this.hideOverlay();
                            else if (focusedIndex === 0) return;
                        }
                    } else {
                        focusableElements[focusedIndex - 1].focus();
                    }
                } else {
                    if (focusedIndex == -1) {
                        if (this.timeOnly()) {
                            focusableElements[0].focus();
                        } else {
                            let spanIndex = 0;

                            for (let i = 0; i < focusableElements.length; i++) {
                                if (focusableElements[i].tagName === 'SPAN') spanIndex = i;
                            }

                            focusableElements[spanIndex].focus();
                        }
                    } else if (focusedIndex === focusableElements.length - 1) {
                        if (!this.focusTrap() && focusedIndex != -1) return this.hideOverlay();

                        focusableElements[0].focus();
                    } else {
                        focusableElements[focusedIndex + 1].focus();
                    }
                }
            }
        }

        event.preventDefault();
    }

    convertTo24Hour(hours: number, pm: boolean) {
        if (this.hourFormat() == '12') {
            if (hours === 12) {
                return pm ? 12 : 0;
            } else {
                return pm ? hours + 12 : hours;
            }
        }
        return hours;
    }

    constrainTime(hour: number, minute: number, second: number, pm: boolean) {
        let returnTimeTriple: number[] = [hour, minute, second];
        let minHoursExceeds12: boolean = false;
        let value = this.value();
        const convertedHour = this.convertTo24Hour(hour, pm);
        const isRange = this.isRangeSelection(),
            isMultiple = this.isMultipleSelection(),
            isMultiValue = isRange || isMultiple;

        if (isMultiValue) {
            if (!this.value()) {
                this.value.set([this.dates.now(), this.dates.now()]);
            }
            if (isRange) {
                value = this.value()[1] || this.value()[0];
            }
            if (isMultiple) {
                value = this.value()[this.value().length - 1];
            }
        }
        // without a value, updateTime builds the new value on today's date
        const valueDateString = (value && isDate(value) ? value : this.dates.now()).toDateString();
        let isMinDate = this.$minDate() && valueDateString && this.$minDate()!.toDateString() === valueDateString;
        let isMaxDate = this.$maxDate() && valueDateString && this.$maxDate()!.toDateString() === valueDateString;

        if (isMinDate) {
            minHoursExceeds12 = this.$minDate()!.getHours() >= 12;
        }

        const minDate = this.$minDate()!;
        const maxDate = this.$maxDate()!;
        // Clamp to the first field that crosses the bound, then pin the smaller fields to the bound too
        if (isMinDate && minHoursExceeds12 && minDate.getHours() > convertedHour && convertedHour !== 12) {
            this.setCurrentHourPM(minDate.getHours());
            returnTimeTriple = [this.currentHour() || 0, minDate.getMinutes(), minDate.getSeconds()];
        } else if (isMinDate && minDate.getHours() === convertedHour && minDate.getMinutes() > minute) {
            returnTimeTriple[1] = minDate.getMinutes();
            returnTimeTriple[2] = minDate.getSeconds();
        } else if (isMinDate && minDate.getHours() === convertedHour && minDate.getMinutes() === minute && minDate.getSeconds() > second) {
            returnTimeTriple[2] = minDate.getSeconds();
        } else if (isMinDate && minDate.getHours() > convertedHour) {
            returnTimeTriple = [minDate.getHours(), minDate.getMinutes(), minDate.getSeconds()];
        } else if (isMaxDate && maxDate.getHours() < convertedHour) {
            returnTimeTriple = [maxDate.getHours(), maxDate.getMinutes(), maxDate.getSeconds()];
        } else if (isMaxDate && maxDate.getHours() === convertedHour && maxDate.getMinutes() < minute) {
            returnTimeTriple[1] = maxDate.getMinutes();
            returnTimeTriple[2] = maxDate.getSeconds();
        } else if (isMaxDate && maxDate.getHours() === convertedHour && maxDate.getMinutes() === minute && maxDate.getSeconds() < second) {
            returnTimeTriple[2] = maxDate.getSeconds();
        }

        return returnTimeTriple;
    }

    incrementHour(event: any) {
        const prevHour = this.currentHour() ?? 0;
        let newHour = (this.currentHour() ?? 0) + this.stepHour();
        let newPM = this.pm();
        if (this.hourFormat() == '24') newHour = newHour >= 24 ? newHour - 24 : newHour;
        else if (this.hourFormat() == '12') {
            // Before the AM/PM break, now after
            if (prevHour < 12 && newHour > 11) {
                newPM = !this.pm();
            }
            newHour = newHour >= 13 ? newHour - 12 : newHour;
        }
        this.toggleAMPMIfNotMinDate(newPM!);
        const [hour, minute, second] = this.constrainTime(newHour, this.currentMinute()!, this.currentSecond()!, newPM!);
        this.currentHour.set(hour);
        this.currentMinute.set(minute);
        this.currentSecond.set(second);
        event.preventDefault();
    }

    toggleAMPMIfNotMinDate(newPM: boolean) {
        let value = this.value();
        const valueDateString = value && isDate(value) ? value.toDateString() : null;
        let isMinDate = this.$minDate() && valueDateString && this.$minDate()!.toDateString() === valueDateString;
        if (isMinDate && this.$minDate()!.getHours() >= 12) {
            this.pm.set(true);
        } else {
            this.pm.set(newPM);
        }
    }

    onTimePickerElementMouseDown(event: Event, type: number, direction: number) {
        if (!this.$disabled()) {
            this.repeat(event, null, type, direction);
            event.preventDefault();
        }
    }

    onTimePickerElementMouseUp(event: Event) {
        if (!this.$disabled()) {
            this.clearTimePickerTimer();
            this.updateTime();
        }
    }

    onTimePickerElementMouseLeave() {
        if (!this.$disabled() && this.timePickerTimer()) {
            this.clearTimePickerTimer();
            this.updateTime();
        }
    }

    repeat(event: Event | null, interval: number | null, type: number | null, direction: number | null) {
        let i = interval || 500;

        this.clearTimePickerTimer();
        this.timePickerTimer.set(
            setTimeout(() => {
                this.repeat(event, 100, type, direction);
            }, i)
        );

        switch (type) {
            case 0:
                if (direction === 1) this.incrementHour(event);
                else this.decrementHour(event);
                break;

            case 1:
                if (direction === 1) this.incrementMinute(event);
                else this.decrementMinute(event);
                break;

            case 2:
                if (direction === 1) this.incrementSecond(event);
                else this.decrementSecond(event);
                break;
        }

        this.updateInputfield();
    }

    clearTimePickerTimer() {
        if (this.timePickerTimer()) {
            clearTimeout(this.timePickerTimer());
            this.timePickerTimer.set(null);
        }
    }

    decrementHour(event: any) {
        let newHour = (this.currentHour() ?? 0) - this.stepHour();
        let newPM = this.pm();
        if (this.hourFormat() == '24') newHour = newHour < 0 ? 24 + newHour : newHour;
        else if (this.hourFormat() == '12') {
            // If we were at noon/midnight, then switch
            if (this.currentHour() === 12) {
                newPM = !this.pm();
            }
            newHour = newHour <= 0 ? 12 + newHour : newHour;
        }
        this.toggleAMPMIfNotMinDate(newPM!);
        const [hour, minute, second] = this.constrainTime(newHour, this.currentMinute()!, this.currentSecond()!, newPM!);
        this.currentHour.set(hour);
        this.currentMinute.set(minute);
        this.currentSecond.set(second);
        event.preventDefault();
    }

    incrementMinute(event: any) {
        let newMinute = (this.currentMinute() ?? 0) + this.stepMinute();
        newMinute = newMinute > 59 ? newMinute - 60 : newMinute;
        const [hour, minute, second] = this.constrainTime(this.currentHour() || 0, newMinute, this.currentSecond()!, this.pm()!);
        this.currentHour.set(hour);
        this.currentMinute.set(minute);
        this.currentSecond.set(second);
        event.preventDefault();
    }

    decrementMinute(event: any) {
        let newMinute = (this.currentMinute() ?? 0) - this.stepMinute();
        newMinute = newMinute < 0 ? 60 + newMinute : newMinute;
        const [hour, minute, second] = this.constrainTime(this.currentHour() || 0, newMinute, this.currentSecond() || 0, this.pm()!);
        this.currentHour.set(hour);
        this.currentMinute.set(minute);
        this.currentSecond.set(second);
        event.preventDefault();
    }

    incrementSecond(event: any) {
        let newSecond = <any>this.currentSecond() + this.stepSecond();
        newSecond = newSecond > 59 ? newSecond - 60 : newSecond;
        const [hour, minute, second] = this.constrainTime(this.currentHour() || 0, this.currentMinute() || 0, newSecond, this.pm()!);
        this.currentHour.set(hour);
        this.currentMinute.set(minute);
        this.currentSecond.set(second);
        event.preventDefault();
    }

    decrementSecond(event: any) {
        let newSecond = <any>this.currentSecond() - this.stepSecond();
        newSecond = newSecond < 0 ? 60 + newSecond : newSecond;
        const [hour, minute, second] = this.constrainTime(this.currentHour() || 0, this.currentMinute() || 0, newSecond, this.pm()!);
        this.currentHour.set(hour);
        this.currentMinute.set(minute);
        this.currentSecond.set(second);
        event.preventDefault();
    }

    updateTime() {
        let value = this.value();
        if (this.isRangeSelection()) {
            value = this.value()[1] || this.value()[0];
        }
        if (this.isMultipleSelection()) {
            value = this.value()[this.value().length - 1];
        }
        // without a value, the time applies to the day the panel shows on opening: defaultDate when given, today otherwise
        const defaultDate = this.$defaultDate();
        value = value && isDate(value) ? new Date(value.getTime()) : defaultDate && isDate(defaultDate) ? new Date(defaultDate.getTime()) : this.dates.now();

        if (this.hourFormat() == '12') {
            if (this.currentHour() === 12) value.setHours(this.pm() ? 12 : 0);
            else value.setHours(this.pm() ? <number>this.currentHour() + 12 : this.currentHour());
        } else {
            value.setHours(this.currentHour());
        }

        value.setMinutes(this.currentMinute());
        value.setSeconds(this.currentSecond());
        if (this.isRangeSelection()) {
            if (this.value()[1]) value = [this.value()[0], value];
            else value = [value, null];
        }

        if (this.isMultipleSelection()) {
            value = [...this.value().slice(0, -1), value];
        }

        this.updateModel(value);
        this.onSelect.emit(this.dates.writeValue(value));
        this.updateInputfield();
    }

    toggleAMPM(event: any) {
        const newPM = !this.pm();
        this.pm.set(newPM);
        const [hour, minute, second] = this.constrainTime(this.currentHour() || 0, this.currentMinute() || 0, this.currentSecond() || 0, newPM);
        this.currentHour.set(hour);
        this.currentMinute.set(minute);
        this.currentSecond.set(second);
        this.updateTime();
        event.preventDefault();
    }

    onUserInput(event: KeyboardEvent | any) {
        // The input event alone is handled: a paste or drop from the context menu fires no keydown before it
        this.isKeydown.set(false);

        let val = (<HTMLInputElement>event.target).value;
        try {
            let value: any = this.parseValueFromString(val);
            if (this.isValidSelection(value)) {
                // a typed minDate/maxDate day is selectable but parses at 00:00: keep it within the bounds, as selectDate does
                const constrain = (date: Date) => (this.$minDate() && this.$minDate()! > date ? new Date(this.$minDate()!) : this.$maxDate() && this.$maxDate()! < date ? new Date(this.$maxDate()!) : date);
                value = Array.isArray(value) ? value.map((date) => date && constrain(date)) : constrain(value);
                this.updateModel(value);
                this.updateUI();
                this.realignOverlay();
            } else if (this.keepInvalid()) {
                this.updateModel(value);
            }
        } catch (err) {
            //invalid date
            let value = this.keepInvalid() ? val : null;
            this.updateModel(value);
        }

        this.onInput.emit(event);
    }

    isValidSelection(value: any): boolean {
        if (this.isSingleSelection()) {
            return this.isSelectable(value.getDate(), value.getMonth(), value.getFullYear(), false);
        }
        let isValid = value.every((v: any) => this.isSelectable(v.getDate(), v.getMonth(), v.getFullYear(), false));
        if (isValid && this.isRangeSelection()) {
            isValid = value.length === 1 || (value.length > 1 && value[1] >= value[0]);
        }
        return isValid;
    }

    parseValueFromString(text: string): Date | Date[] | null {
        if (!text || text.trim().length === 0) {
            return null;
        }

        let value: any;

        if (this.isSingleSelection()) {
            value = this.parseDateTime(text);
        } else if (this.isMultipleSelection()) {
            let tokens = text.split(this.multipleSeparator());
            value = [];
            for (let token of tokens) {
                value.push(this.parseDateTime(token.trim()));
            }
        } else if (this.isRangeSelection()) {
            // the separator surrounded by spaces, or an en dash, an em dash, a hyphen between spaces or `to`
            let tokens = dateRangeSplit(text, ' ' + this.rangeSeparator() + ' ');
            value = [];
            for (let i = 0; i < tokens.length; i++) {
                value[i] = this.parseDateTime(tokens[i].trim());
            }
        }

        return value;
    }

    parseDateTime(text: any): Date {
        let date: Date;
        let parts: string[] = text.split(' ');

        if (this.timeOnly()) {
            date = this.dates.now();
            this.populateTime(date, parts[0], parts[1]);
        } else {
            const dateFormat = this.getDateFormat();
            if (this.showTime()) {
                let ampm = this.hourFormat() == '12' ? parts.pop() : null;
                let timeString = parts.pop();

                date = this.parseDate(parts.join(' '), dateFormat);
                this.populateTime(date, timeString, ampm);
            } else {
                date = this.parseDate(text, dateFormat);
            }
        }

        return date;
    }

    populateTime(value: any, timeString: any, ampm: any) {
        if (this.hourFormat() == '12' && !ampm) {
            throw 'Invalid Time';
        }

        this.pm.set(ampm === 'PM' || ampm === 'pm');
        let time = this.parseTime(timeString);
        value.setHours(time.hour);
        value.setMinutes(time.minute);
        value.setSeconds(time.second);
    }

    isValidDate(date: any) {
        return isDate(date) && isNotEmpty(date);
    }

    updateUI() {
        let propValue = this.value();
        if (Array.isArray(propValue)) {
            propValue = propValue.length === 2 ? propValue[1] : propValue[0];
        }

        let val = this.$defaultDate() && this.isValidDate(this.$defaultDate()) && !this.value() ? this.$defaultDate() : propValue && this.isValidDate(propValue) ? propValue : this.dates.now();

        this.currentMonth.set(val.getMonth());
        this.currentYear.set(val.getFullYear());
        this.createMonths(this.currentMonth(), this.currentYear());

        if (this.showTime() || this.timeOnly()) {
            this.setCurrentHourPM(val.getHours());
            this.currentMinute.set(val.getMinutes());
            this.currentSecond.set(this.showSeconds() ? val.getSeconds() : 0);
        }
    }

    showOverlay() {
        if (!this.overlayVisible()) {
            this.presetToday.set(this.dates.now());
            this.focusedPresetIndex.set(-1);
            this.updateUI();

            if (!this.touchUI()) {
                this.preventFocus.set(true);
            }

            this.overlayMinWidth.set(this.el.nativeElement.offsetWidth);
            this.overlayVisible.set(true);
        }
    }

    hideOverlay() {
        const activeElement = this.document.activeElement;
        const isFocusInDatepicker = !activeElement || activeElement === this.document.body || this.el.nativeElement.contains(activeElement) || (this.overlay() && this.overlay()!.contains(activeElement));

        if (isFocusInDatepicker) {
            this.inputfieldViewChild()?.nativeElement.focus();
        }

        this.overlayVisible.set(false);
        this.clearTimePickerTimer();

        if (this.touchUI()) {
            this.disableModality();
        }
    }

    toggle() {
        if (!this.inline()) {
            if (!this.overlayVisible()) {
                this.showOverlay();
                this.inputfieldViewChild()?.nativeElement.focus();
            } else {
                this.hideOverlay();
            }
        }
    }

    onOverlayBeforeEnter(event: MotionEvent) {
        this.overlay.set(event.element as HTMLElement);
        this.$attrSelector && this.overlay()!.setAttribute(this.$attrSelector, '');
        const styles = !this.inline() ? { position: 'absolute', top: '0', minWidth: `${this.overlayMinWidth()}px` } : undefined;
        addStyle(this.overlay()!, styles || {});
        this.appendOverlay();
        this.alignOverlay();
        this.setZIndex();
        this.updateFocus();
        this.bindListeners();
        this.onShow.emit(event.element as HTMLElement);
    }

    onOverlayAfterLeave(event: MotionEvent) {
        if (this.autoZIndex()) {
            ZIndexUtils.clear(event.element as HTMLElement);
        }
        this.restoreOverlayAppend();
        this.onOverlayHide();

        this.onClose.emit(event.element as HTMLElement);
    }

    appendOverlay() {
        if (this.$appendTo() && this.$appendTo() !== 'self') {
            if (this.$appendTo() === 'body') this.document.body.appendChild(<HTMLElement>this.overlay());
            else appendChild(this.$appendTo(), this.overlay()!);
        }
    }

    restoreOverlayAppend() {
        if (this.overlay() && this.$appendTo() !== 'self') {
            this.el.nativeElement.appendChild(this.overlay()!);
        }
    }

    // a month can have 4 to 6 rows: a panel opened above the input has to move with its new height
    realignOverlay() {
        if (this.overlayVisible() && !this.inline()) {
            this.cd.detectChanges();
            this.alignOverlay();
        }
    }

    alignOverlay() {
        if (this.touchUI()) {
            if (this.overlay()) {
                // center the panel in the viewport over the modal mask
                addStyle(this.overlay()!, { position: 'fixed', inset: '0', margin: 'auto', width: 'fit-content', height: 'fit-content', minWidth: '80vw' });
            }
            this.enableModality(this.overlay());
        } else if (this.overlay()) {
            if (this.$appendTo() && this.$appendTo() !== 'self') {
                absolutePosition(this.overlay()!, this.inputfieldViewChild()?.nativeElement);
            } else {
                relativePosition(this.overlay()!, this.inputfieldViewChild()?.nativeElement);
            }
        }
    }

    bindListeners() {
        this.bindDocumentClickListener();
        this.bindDocumentResizeListener();
        this.bindScrollListener();
    }

    setZIndex() {
        if (this.autoZIndex()) {
            if (this.touchUI()) ZIndexUtils.set('modal', this.overlay(), this.baseZIndex() || this.config.zIndex.modal);
            else ZIndexUtils.set('overlay', this.overlay(), this.baseZIndex() || this.config.zIndex.overlay);
        }
    }

    enableModality(element: any) {
        if (!this.mask() && this.touchUI()) {
            this.mask.set(this.renderer.createElement('div'));
            this.renderer.setStyle(this.mask(), 'zIndex', String(parseInt(element.style.zIndex) - 1));
            let maskStyleClass = 'p-overlay-mask p-datepicker-mask p-datepicker-mask-scrollblocker p-overlay-mask p-overlay-mask-enter-active';
            addClass(this.mask()!, maskStyleClass);

            this.maskClickListener.set(
                this.renderer.listen(this.mask(), 'click', (event: any) => {
                    this.disableModality();
                    this.overlayVisible.set(false);
                })
            );
            this.renderer.appendChild(this.document.body, this.mask());
            blockBodyScroll();
        }
    }

    disableModality() {
        if (this.mask()) {
            addClass(this.mask()!, 'p-overlay-mask-leave');
            if (!this.animationEndListener()) {
                this.animationEndListener.set(this.renderer.listen(this.mask(), 'animationend', this.destroyMask.bind(this)));
            }
        }
    }

    destroyMask() {
        if (!this.mask()) {
            return;
        }
        const mask = this.mask();
        this.renderer.removeChild(this.document.body, mask);
        let bodyChildren = this.document.body.children;
        let hasBlockerMasks!: boolean;
        for (let i = 0; i < bodyChildren.length; i++) {
            let bodyChild = bodyChildren[i];
            // the renderer may defer the removal (on destroy, with animations): ignore this picker's own mask
            if (bodyChild !== mask && hasClass(bodyChild, 'p-datepicker-mask-scrollblocker')) {
                hasBlockerMasks = true;
                break;
            }
        }

        if (!hasBlockerMasks) {
            unblockBodyScroll();
        }

        this.unbindAnimationEndListener();
        this.unbindMaskClickListener();
        this.mask.set(null);
    }

    unbindMaskClickListener() {
        if (this.maskClickListener()) {
            this.maskClickListener()!();
            this.maskClickListener.set(null);
        }
    }

    unbindAnimationEndListener() {
        if (this.animationEndListener() && this.mask()) {
            this.animationEndListener()!();
            this.animationEndListener.set(null);
        }
    }

    getDateFormat() {
        return this.dateFormat() || this.getTranslation('dateFormat');
    }

    getFirstDateOfWeek() {
        // the input wins when it is set, otherwise the translation of the application, otherwise the locale
        const own = this.firstDayOfWeek() as unknown;
        return own !== undefined && own !== null && own !== '' ? (own as number) : this.dateNames().firstDayOfWeek;
    }

    // Ported from jquery-ui datepicker formatDate
    formatDate(date: any, format: any) {
        if (!date) {
            return '';
        }

        let iFormat!: any;
        const lookAhead = (match: string) => {
                const matches = iFormat + 1 < format.length && format.charAt(iFormat + 1) === match;
                if (matches) {
                    iFormat++;
                }
                return matches;
            },
            formatNumber = (match: string, value: any, len: any) => {
                let num = '' + value;
                if (lookAhead(match)) {
                    while (num.length < len) {
                        num = '0' + num;
                    }
                }
                return num;
            },
            formatName = (match: string, value: any, shortNames: any, longNames: any) => {
                return lookAhead(match) ? longNames[value] : shortNames[value];
            };
        let formattedDate = '';
        let literal = false;

        if (date) {
            for (iFormat = 0; iFormat < format.length; iFormat++) {
                if (literal) {
                    if (format.charAt(iFormat) === "'" && !lookAhead("'")) {
                        literal = false;
                    } else {
                        formattedDate += format.charAt(iFormat);
                    }
                } else {
                    switch (format.charAt(iFormat)) {
                        case 'd':
                            formattedDate += formatNumber('d', date.getDate(), 2);
                            break;
                        case 'D':
                            formattedDate += formatName('D', date.getDay(), this.dateNames().dayNamesShort, this.dateNames().dayNames);
                            break;
                        case 'o':
                            formattedDate += formatNumber('o', Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000), 3);
                            break;
                        case 'm':
                            formattedDate += formatNumber('m', date.getMonth() + 1, 2);
                            break;
                        case 'M':
                            formattedDate += formatName('M', date.getMonth(), this.dateNames().monthNamesShort, this.dateNames().monthNames);
                            break;
                        case 'y':
                            formattedDate += lookAhead('y') ? date.getFullYear() : (date.getFullYear() % 100 < 10 ? '0' : '') + (date.getFullYear() % 100);
                            break;
                        case '@':
                            formattedDate += date.getTime();
                            break;
                        case '!':
                            formattedDate += date.getTime() * 10000 + <number>this.ticksTo1970();
                            break;
                        case "'":
                            if (lookAhead("'")) {
                                formattedDate += "'";
                            } else {
                                literal = true;
                            }
                            break;
                        default:
                            formattedDate += format.charAt(iFormat);
                    }
                }
            }
        }
        return formattedDate;
    }

    formatTime(date: any) {
        if (!date) {
            return '';
        }

        let formattedTime = '';
        let hours = date.getHours();
        let minutes = date.getMinutes();
        let seconds = date.getSeconds();

        if (this.hourFormat() == '12' && hours > 11 && hours != 12) {
            hours -= 12;
        }

        if (this.hourFormat() == '12') {
            formattedTime += hours === 0 ? 12 : hours < 10 ? '0' + hours : hours;
        } else {
            formattedTime += hours < 10 ? '0' + hours : hours;
        }
        formattedTime += ':';
        formattedTime += minutes < 10 ? '0' + minutes : minutes;

        if (this.showSeconds()) {
            formattedTime += ':';
            formattedTime += seconds < 10 ? '0' + seconds : seconds;
        }

        if (this.hourFormat() == '12') {
            formattedTime += date.getHours() > 11 ? ' PM' : ' AM';
        }

        return formattedTime;
    }

    parseTime(value: any) {
        let tokens: string[] = value.split(':');
        let validTokenLength = this.showSeconds() ? 3 : 2;

        if (tokens.length !== validTokenLength) {
            throw 'Invalid time';
        }

        let h = parseInt(tokens[0]);
        let m = parseInt(tokens[1]);
        let s = this.showSeconds() ? parseInt(tokens[2]) : null;

        if (isNaN(h) || isNaN(m) || h > 23 || m > 59 || (this.hourFormat() == '12' && h > 12) || (this.showSeconds() && (isNaN(<any>s) || <any>s > 59))) {
            throw 'Invalid time';
        } else {
            if (this.hourFormat() == '12') {
                if (h !== 12 && this.pm()) {
                    h += 12;
                } else if (!this.pm() && h === 12) {
                    h -= 12;
                }
            }

            return { hour: h, minute: m, second: s };
        }
    }

    // Ported from jquery-ui datepicker parseDate
    parseDate(value: any, format: any) {
        if (format == null || value == null) {
            throw 'Invalid arguments';
        }

        value = typeof value === 'object' ? value.toString() : value + '';
        if (value === '') {
            return null;
        }

        let iFormat!: any,
            dim,
            extra,
            iValue = 0,
            shortYearCutoff = typeof this.shortYearCutoff() !== 'string' ? this.shortYearCutoff() : (this.dates.now().getFullYear() % 100) + parseInt(this.shortYearCutoff(), 10),
            year = -1,
            month = -1,
            day = -1,
            doy = -1,
            literal = false,
            date,
            lookAhead = (match: any) => {
                let matches = iFormat + 1 < format.length && format.charAt(iFormat + 1) === match;
                if (matches) {
                    iFormat++;
                }
                return matches;
            },
            getNumber = (match: any) => {
                let isDoubled = lookAhead(match),
                    size = match === '@' ? 14 : match === '!' ? 20 : match === 'y' && isDoubled ? 4 : match === 'o' ? 3 : 2,
                    minSize = match === 'y' ? size : 1,
                    digits = new RegExp('^\\d{' + minSize + ',' + size + '}'),
                    num = value.substring(iValue).match(digits);
                if (!num) {
                    throw 'Missing number at position ' + iValue;
                }
                iValue += num[0].length;
                return parseInt(num[0], 10);
            },
            getName = (match: any, shortNames: any, longNames: any) => {
                let index = -1;
                let arr = lookAhead(match) ? longNames : shortNames;
                let names = [];

                for (let i = 0; i < arr.length; i++) {
                    (names as any[]).push([i, arr[i]]);
                }
                (names as any[]).sort((a, b) => {
                    return -((a as any)[1].length - (b as any)[1].length);
                });

                for (let i = 0; i < (names as any[]).length; i++) {
                    let name = (names as any[])[i][1];
                    if (value.substr(iValue, (name as string).length).toLowerCase() === (name as string).toLowerCase()) {
                        index = (names as any[])[i][0];
                        iValue += (name as string).length;
                        break;
                    }
                }

                if (index !== -1) {
                    return index + 1;
                } else {
                    throw 'Unknown name at position ' + iValue;
                }
            },
            checkLiteral = () => {
                if (value.charAt(iValue) !== format.charAt(iFormat)) {
                    throw 'Unexpected literal at position ' + iValue;
                }
                iValue++;
            };

        if (this.view() === 'month') {
            day = 1;
        }

        for (iFormat = 0; iFormat < format.length; iFormat++) {
            if (literal) {
                if (format.charAt(iFormat) === "'" && !lookAhead("'")) {
                    literal = false;
                } else {
                    checkLiteral();
                }
            } else {
                switch (format.charAt(iFormat)) {
                    case 'd':
                        day = getNumber('d');
                        break;
                    case 'D':
                        getName('D', this.dateNames().dayNamesShort, this.dateNames().dayNames);
                        break;
                    case 'o':
                        doy = getNumber('o');
                        break;
                    case 'm':
                        month = getNumber('m');
                        break;
                    case 'M':
                        month = getName('M', this.dateNames().monthNamesShort, this.dateNames().monthNames);
                        break;
                    case 'y':
                        year = getNumber('y');
                        break;
                    case '@':
                        date = new Date(getNumber('@'));
                        year = date.getFullYear();
                        month = date.getMonth() + 1;
                        day = date.getDate();
                        break;
                    case '!':
                        date = new Date((getNumber('!') - <number>this.ticksTo1970()) / 10000);
                        year = date.getFullYear();
                        month = date.getMonth() + 1;
                        day = date.getDate();
                        break;
                    case "'":
                        if (lookAhead("'")) {
                            checkLiteral();
                        } else {
                            literal = true;
                        }
                        break;
                    default:
                        checkLiteral();
                }
            }
        }

        if (iValue < value.length) {
            extra = value.substr(iValue);
            if (!/^\s+/.test(extra)) {
                throw 'Extra/unparsed characters found in date: ' + extra;
            }
        }

        if (year === -1) {
            year = this.dates.now().getFullYear();
        } else if (year < 100) {
            year += this.dates.now().getFullYear() - (this.dates.now().getFullYear() % 100) + (year <= shortYearCutoff ? 0 : -100);
        }

        if (doy > -1) {
            month = 1;
            day = doy;
            dim = this.getDaysCountInMonth(month - 1, year);
            while (day > dim) {
                month++;
                day -= dim;
                dim = this.getDaysCountInMonth(month - 1, year);
            }
        }

        if (this.view() === 'year') {
            month = month === -1 ? 1 : month;
            day = day === -1 ? 1 : day;
        }

        date = this.daylightSavingAdjust(new Date(year, month - 1, day));

        if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
            throw 'Invalid date'; // E.g. 31/02/00
        }

        return date;
    }

    daylightSavingAdjust(date: any) {
        if (!date) {
            return null;
        }

        date.setHours(date.getHours() > 12 ? date.getHours() + 2 : 0);

        return date;
    }

    isValidDateForTimeConstraints(selectedDate: Date) {
        if (this.keepInvalid()) {
            return true; // If we are keeping invalid dates, we don't need to check for time constraints
        }
        return (!this.$minDate() || selectedDate >= this.$minDate()!) && (!this.$maxDate() || selectedDate <= this.$maxDate()!);
    }

    onTodayButtonClick(event: any) {
        const date: Date = this.dates.now();
        const dateMeta = {
            day: date.getDate(),
            month: date.getMonth(),
            year: date.getFullYear(),
            otherMonth: date.getMonth() !== this.currentMonth() || date.getFullYear() !== this.currentYear(),
            today: true,
            selectable: true
        };

        // selectDate applies the time picker values: set them to now, not to the time of the current value
        if (this.showTime() || this.timeOnly()) {
            this.setCurrentHourPM(date.getHours());
            this.currentMinute.set(date.getMinutes());
            this.currentSecond.set(this.showSeconds() ? date.getSeconds() : 0);
        }

        this.createMonths(date.getMonth(), date.getFullYear());
        this.onDateSelect(event, dateMeta);
        this.onTodayClick.emit(this.dates.write(date));
    }

    onClearButtonClick(event: any) {
        this.updateModel(null);
        this.updateInputfield();
        this.hideOverlay();
        this.onClearClick.emit(event);
    }

    createResponsiveStyle() {
        if (this.numberOfMonths() > 1 && this.responsiveOptions()) {
            if (!this.responsiveStyleElement()) {
                this.responsiveStyleElement.set(this.renderer.createElement('style'));
                (<HTMLStyleElement>this.responsiveStyleElement()).type = 'text/css';
                setAttribute(this.responsiveStyleElement()!, 'nonce', this.config?.csp()?.nonce);
                this.renderer.appendChild(this.document.body, this.responsiveStyleElement());
            }

            let innerHTML = '';
            if (this.responsiveOptions()) {
                let responsiveOptions = [...this.responsiveOptions()!].filter((o) => !!(o.breakpoint && o.numMonths)).sort((o1: any, o2: any) => -1 * o1.breakpoint.localeCompare(o2.breakpoint, undefined, { numeric: true }));

                // the panel carries the id in data-p-responsive, popup or inline
                const calendar = `[data-p-responsive="${this.attributeSelector}"] .p-datepicker-calendar-container > .p-datepicker-calendar`;

                for (let i = 0; i < responsiveOptions.length; i++) {
                    let { breakpoint, numMonths } = responsiveOptions[i];
                    // the last visible month shows the next button, hidden on all but the last month
                    let styles = `
                        ${calendar}:nth-child(${numMonths}) .p-datepicker-next-button {
                            visibility: visible !important;
                        }
                    `;

                    for (let j: number = <number>numMonths; j < this.numberOfMonths(); j++) {
                        styles += `
                            ${calendar}:nth-child(${j + 1}) {
                                display: none !important;
                            }
                        `;
                    }

                    innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            ${styles}
                        }
                    `;
                }
            }

            (<HTMLStyleElement>this.responsiveStyleElement()).innerHTML = innerHTML;
            setAttribute(this.responsiveStyleElement()!, 'nonce', this.config?.csp()?.nonce);
        }
    }

    destroyResponsiveStyleElement() {
        if (this.responsiveStyleElement()) {
            this.responsiveStyleElement()!.remove();
            this.responsiveStyleElement.set(null);
        }
    }

    bindDocumentClickListener() {
        if (!this.documentClickListener()) {
            this.zone.runOutsideAngular(() => {
                const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : this.document;

                this.documentClickListener.set(
                    this.renderer.listen(documentTarget, 'mousedown', (event) => {
                        if (this.isOutsideClicked(event) && this.overlayVisible()) {
                            this.zone.run(() => {
                                this.hideOverlay();
                                this.onClickOutside.emit(event);
                            });
                        }
                    })
                );
            });
        }
    }

    unbindDocumentClickListener() {
        if (this.documentClickListener()) {
            this.documentClickListener()!();
            this.documentClickListener.set(null);
        }
    }

    bindDocumentResizeListener() {
        if (!this.documentResizeListener() && !this.touchUI()) {
            this.documentResizeListener.set(this.renderer.listen(this.window, 'resize', this.onWindowResize.bind(this)));
        }
    }

    unbindDocumentResizeListener() {
        if (this.documentResizeListener()) {
            this.documentResizeListener()!();
            this.documentResizeListener.set(null);
        }
    }

    bindScrollListener() {
        if (!this.scrollHandler()) {
            this.scrollHandler.set(
                new ConnectedOverlayScrollHandler(this.el?.nativeElement, () => {
                    if (this.overlayVisible()) {
                        this.hideOverlay();
                    }
                })
            );
        }

        this.scrollHandler()!.bindScrollListener();
    }

    unbindScrollListener() {
        if (this.scrollHandler()) {
            this.scrollHandler()!.unbindScrollListener();
        }
    }

    isOutsideClicked(event: Event) {
        // inside a shadow root, event.target is retargeted to the shadow host: use the real target
        const target = event.composedPath?.()[0] ?? event.target;
        return !(this.el.nativeElement.isSameNode(target) || this.isNavIconClicked(event) || this.el.nativeElement.contains(target) || (this.overlay() && this.overlay()!.contains(<Node>target)));
    }

    isNavIconClicked(event: any) {
        return hasClass(event.target, 'p-datepicker-prev-button') || hasClass(event.target, 'p-datepicker-prev-icon') || hasClass(event.target, 'p-datepicker-next-button') || hasClass(event.target, 'p-datepicker-next-icon');
    }

    onWindowResize() {
        if (this.overlayVisible() && !isTouchDevice()) {
            this.hideOverlay();
        }
    }

    onOverlayHide() {
        this.currentView.set(this.view());
        this.dateViewPanelWidth = null;

        if (this.mask()) {
            this.destroyMask();
        }

        this.unbindDocumentClickListener();
        this.unbindDocumentResizeListener();
        this.unbindScrollListener();
        this.overlay.set(null);
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any): void {
        this.value.set(this.readModelValue(value));
        if (this.value() && typeof this.value() === 'string') {
            try {
                this.value.set(this.parseValueFromString(this.value()));
            } catch {
                if (this.keepInvalid()) {
                    this.value.set(value);
                }
            }
        }

        this.updateInputfield();
        this.updateUI();
    }

    /**
     * A value of the model as the internal value: wall clock dates of the display zone. With `dataType: 'date'`, the dates and the ISO 8601 texts are read
     * by the DateAdapter; other texts are parsed with the date format afterwards, and the `string` data type keeps its texts.
     */
    private readModelValue(value: any): any {
        if (this.dataType() === 'string' || value === null || value === undefined || value === '') return value;
        const read = (item: any) => {
            if (item === null || item === undefined || (this.dates.native && item instanceof Date)) return item;
            if (typeof item === 'string') {
                const date = this.dates.adapter.deserialize(item);
                return date === null ? item : this.dates.adapter.toWallClockDate(date);
            }
            return this.dates.read(item) ?? item;
        };
        if (!Array.isArray(value)) return read(value);
        const items = value.map(read);
        // a list of dates kept as they are stays the same array
        return items.every((item, index) => item === value[index]) ? value : items;
    }

    onDestroy() {
        if (this.scrollHandler()) {
            this.scrollHandler()!.destroy();
            this.scrollHandler.set(null);
        }

        if (this.translationSubscription()) {
            this.translationSubscription()!.unsubscribe();
        }

        if (this.overlay() && this.autoZIndex()) {
            ZIndexUtils.clear(this.overlay());
        }

        this.destroyResponsiveStyleElement();
        this.clearTimePickerTimer();
        this.restoreOverlayAppend();
        this.onOverlayHide();
    }
}

@NgModule({
    imports: [DatePicker, SharedModule],
    exports: [DatePicker, SharedModule]
})
export class DatePickerModule {}
