# Angular DatePicker Component

DatePicker is an input component to select a date.

## Basic

Two-way value binding is defined using the standard ngModel directive referencing to a Date property.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerBasicDemo {
    date: Date | undefined;
}
```

## Format

Default date format is mm/dd/yy which can be customized using the dateFormat property. Following options can be a part of the format. d - day of month (no leading zero) dd - day of month (two digit) o - day of the year (no leading zeros) oo - day of the year (three digit) D - day name short DD - day name long m - month of year (no leading zero) mm - month of year (two digit) M - month name short MM - month name long y - year (two digit) yy - year (four digit) @ - Unix timestamp (ms since 01/01/1970) ! - Windows ticks (100ns since 01/01/0001) '...' - literal text '' - single quote anything else - literal text

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" dateFormat="dd.mm.yy" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerFormatDemo {
    date: Date | undefined;
}
```

## Mask

DatePicker can be used with the pInputMask directive to enforce a specific input format.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { InputMaskModule } from '@exhaustive-ui/core/inputmask';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" dateFormat="dd/mm/yy" placeholder="dd/mm/yyyy" pInputMask="99/99/9999" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule, InputMaskModule]
})
export class DatepickerMaskDemo {
    date: Date | undefined;
}
```

## Locale

Locale for different languages and formats is defined globally, refer to the ExhaustiveUI Locale configuration for more information.

## Dates and time zones

DatePicker reads and writes its dates through the DateAdapter of the application. By default, the model holds Date objects shown in the zone of the device. With provideLuxonDateAdapter from @exhaustive-ui/core/date/luxon (it needs the luxon package), the dates are shown and typed in the given zone and the model receives ISO instants in UTC. The model can hold a Date , an ISO 8601 text or a Luxon DateTime , and so can minDate , maxDate , disabledDates and defaultDate . Today, the presets and the limits follow the zone. With dataType="string" , the model keeps the text of the input. The names of the months and the days and the first day of the week come from the locale, unless the translation sets them or the firstDayOfWeek input is set. The Internationalization guide describes the date adapters, the time zones and a complete recipe for dates stored in UTC.

## Icon

An additional icon is displayed next to the input field when showIcon is present.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { FluidModule } from '@exhaustive-ui/core/fluid';
import { clock } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    template: `
        <p-fluid class="card flex flex-wrap gap-4">
            <div class="flex-auto">
                <label for="buttondisplay" class="font-bold block mb-2"> Button </label>
                <p-date-picker [(ngModel)]="date1" [showIcon]="true" inputId="buttondisplay" [showOnFocus]="false" />
            </div>
            <div class="flex-auto">
                <label for="icondisplay" class="font-bold block mb-2"> Default Icon </label>
                <p-date-picker [(ngModel)]="date2" [iconDisplay]="'input'" [showIcon]="true" inputId="icondisplay" />
            </div>
            <div class="flex-auto">
                <label for="templatedisplay" class="font-bold block mb-2"> Custom Icon </label>
                <p-date-picker [(ngModel)]="date3" [iconDisplay]="'input'" [showIcon]="true" [timeOnly]="true" inputId="templatedisplay">
                    <ng-template #inputicon let-clickCallBack="clickCallBack">
                        <svg pIcon [icon]="clock" (click)="clickCallBack($event)"></svg>
                    </ng-template>
                </p-date-picker>
            </div>
        </p-fluid>
    `,
    standalone: true,
    imports: [SvgIcon, FormsModule, DatePickerModule, FluidModule]
})
export class DatepickerIconDemo {
    clock = clock;

    date1: Date | undefined;

    date2: Date | undefined;

    date3: Date | undefined;
}
```

## Min / Max

Boundaries for the permitted dates that can be entered are defined with minDate and maxDate properties.

```typescript
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" [minDate]="minDate" [maxDate]="maxDate" [readonlyInput]="true" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerMinmaxDemo implements OnInit {
    date: Date | undefined;

    minDate: Date | undefined;

    maxDate: Date | undefined;

    ngOnInit() {
        let today = new Date();
        let month = today.getMonth();
        let year = today.getFullYear();
        let prevMonth = month === 0 ? 11 : month - 1;
        let prevYear = prevMonth === 11 ? year - 1 : year;
        let nextMonth = month === 11 ? 0 : month + 1;
        let nextYear = nextMonth === 0 ? year + 1 : year;
        this.minDate = new Date();
        this.minDate.setMonth(prevMonth);
        this.minDate.setFullYear(prevYear);
        this.maxDate = new Date();
        this.maxDate.setMonth(nextMonth);
        this.maxDate.setFullYear(nextYear);
    }
}
```

## Multiple

In order to choose multiple dates, set selectionMode as multiple . In this mode, the value binding should be an array.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="dates" selectionMode="multiple" [readonlyInput]="true" ariaLabel="Dates" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerMultipleDemo {
    dates: Date[] | undefined;
}
```

## Range

A range of dates can be selected by defining selectionMode as range , in this case the bound value would be an array with two values where first date is the start of the range and second date is the end.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="rangeDates" selectionMode="range" [readonlyInput]="true" ariaLabel="Date range" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerRangeDemo {
    rangeDates: Date[] | undefined;
}
```

## Range Presets

In the range selection mode, the presets input lists ranges next to the calendar, below it on small screens. The built-in presets are today , yesterday , last7Days , last30Days , last90Days , thisWeek , lastWeek , monthToDate , thisMonth , lastMonth , yearToDate , thisYear and lastYear , listed in the order of the array. They are computed from the current day each time the panel opens, and the weeks start on the firstDayOfWeek of the locale or of the input of the same name, here Monday. Picking a preset sets the value, shows its months, emits onPresetSelect and onSelect with the last day, and closes the popup as a range completed in the calendar does. The preset that matches the value is highlighted. The presets are ignored in the single and multiple modes. Their labels come from the datePresets key of the locale .

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule, type DateRangePresetKey } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex flex-wrap justify-center gap-4">
            <p-date-picker [(ngModel)]="range" selectionMode="range" [presets]="presets" [firstDayOfWeek]="1" [showIcon]="true" ariaLabel="Period" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerPresetsDemo {
    range: Date[] | undefined;

    presets: DateRangePresetKey[] = ['today', 'yesterday', 'thisWeek', 'lastWeek', 'last30Days', 'monthToDate', 'lastMonth', 'yearToDate', 'lastYear'];
}
```

## Custom Presets

A custom preset has a label and a range : a pair of dates, or a function that computes them when the panel opens. Custom presets mix with the keys of the built-in ones, a key identifies them and disabled turns them off. The ranges are cut to minDate and maxDate , and a preset left out of them is disabled. The presets are displayed in the inline mode too, and a preset template customizes them.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule, type DateRangePreset, type DateRangePresetKey } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker class="max-w-full" [(ngModel)]="range" selectionMode="range" [presets]="presets" [inline]="true" ariaLabel="Reporting period" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerCustompresetsDemo {
    range: Date[] | undefined;

    presets: (DateRangePresetKey | DateRangePreset)[] = [
        'today',
        { label: 'Next 7 days', range: () => [new Date(), this.addDays(new Date(), 6)] },
        { key: 'thisQuarter', label: 'This quarter', range: () => this.quarter(0) },
        { key: 'lastQuarter', label: 'Last quarter', range: () => this.quarter(-1) },
        'thisYear'
    ];

    addDays(date: Date, days: number): Date {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    }

    quarter(offset: number): [Date, Date] {
        const today = new Date();
        const first = Math.floor(today.getMonth() / 3) * 3 + offset * 3;
        return [new Date(today.getFullYear(), first, 1), new Date(today.getFullYear(), first + 3, 0)];
    }
}
```

## Button Bar

When showButtonBar is present, today and clear buttons are displayed at the footer. The content can be fully customized with the buttonbar template as well.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { times } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex justify-center gap-4 flex-wrap">
            <p-date-picker [(ngModel)]="date" [showButtonBar]="true" placeholder="Basic" ariaLabel="Date" />
            <p-date-picker [(ngModel)]="dates" [showButtonBar]="true" placeholder="Customized" selectionMode="range" [readonlyInput]="true" ariaLabel="Date range">
                <ng-template #buttonbar let-todayCallback="todayCallback" let-clearCallback="clearCallback">
                    <div class="flex justify-between w-full">
                        <div class="flex gap-2">
                            <p-button size="small" label="Exact" severity="secondary" />
                            <p-button size="small" label="Flexible" severity="secondary" />
                        </div>
                        <div class="flex gap-2">
                            <p-button size="small" label="Today" (click)="todayCallback($event)" variant="outlined" />
                            <p-button size="small" [icon]="times" severity="danger" variant="text" (click)="clearCallback($event)" />
                        </div>
                    </div>
                </ng-template>
            </p-date-picker>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule, ButtonModule]
})
export class DatepickerButtonbarDemo {
    times = times;

    date: Date | undefined;

    dates: Date[] | undefined;
}
```

## Time

A time picker is displayed when showTime is enabled where 12/24 hour format is configured with hourFormat property. In case, only time needs to be selected, add timeOnly to hide the date section.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { FluidModule } from '@exhaustive-ui/core/fluid';

@Component({
    template: `
        <p-fluid class="card flex flex-wrap gap-4">
            <div class="flex-auto">
                <label for="calendar-12h" class="font-bold block mb-2"> 12h Format </label>
                <p-date-picker inputId="calendar-12h" [(ngModel)]="datetime12h" [showTime]="true" [hourFormat]="12" />
            </div>
            <div class="flex-auto">
                <label for="calendar-24h" class="font-bold block mb-2"> 24h Format </label>
                <p-date-picker inputId="calendar-24h" [(ngModel)]="datetime24h" [showTime]="true" [hourFormat]="24" />
            </div>
            <div class="flex-auto">
                <label for="calendar-timeonly" class="font-bold block mb-2"> Time Only </label>
                <p-date-picker inputId="calendar-timeonly" [(ngModel)]="time" [timeOnly]="true" />
            </div>
        </p-fluid>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule, FluidModule]
})
export class DatepickerTimeDemo {
    datetime12h: Date[] | undefined;

    datetime24h: Date[] | undefined;

    time: Date[] | undefined;
}
```

## Month Picker

Month only picker is enabled by specifying view as month in addition to a suitable dateFormat .

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" view="month" dateFormat="mm/yy" [readonlyInput]="true" ariaLabel="Month" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerMonthDemo {
    date: Date[] | undefined;
}
```

## Year Picker

Specifying view as year in addition to a suitable dateFormat enables the year picker.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" view="year" dateFormat="yy" ariaLabel="Year" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerYearDemo {
    date: Date[] | undefined;
}
```

## Multiple Months

Number of months to display is configured with the numberOfMonths property.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" [numberOfMonths]="2" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerMultiplemonthsDemo {
    date: Date[] | undefined;
}
```

## Date Template

Custom content can be placed inside date cells with the ng-template property that takes a Date as a parameter.

```typescript
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" ariaLabel="Date">
                <ng-template #date let-date>
                    <strong *ngIf="date.day > 10 && date.day < 15; else elseBlock" style="text-decoration: line-through">{{ date.day }}</strong>
                    <ng-template #elseBlock>{{ date.day }}</ng-template>
                </ng-template>
            </p-date-picker>
        </div>
    `,
    standalone: true,
    imports: [CommonModule, FormsModule, DatePickerModule]
})
export class DatepickerDatetemplateDemo {
    date: Date[] | undefined;
}
```

## Header and Footer

Custom content can be placed above and below the calendar with the header and footer templates.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" ariaLabel="Date">
                <ng-template #header><div class="font-semibold pb-2">Departure date</div></ng-template>
                <ng-template #footer><div class="text-sm pt-2">Times are in Coordinated Universal Time (UTC).</div></ng-template>
            </p-date-picker>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerTemplateDemo {
    date: Date | undefined;
}
```

## Inline

DatePicker is displayed as a popup by default, add inline property to customize this behavior.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker class="max-w-full" [(ngModel)]="date" [inline]="true" [showWeek]="true" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerInlineDemo {
    date: Date[] | undefined;
}
```

## Touch UI

When touchUI is enabled, the calendar opens as a modal in the center of the screen, which suits touch devices better than an overlay next to the input.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" [touchUI]="true" [readonlyInput]="true" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerTouchuiDemo {
    date: Date | undefined;
}
```

## Float Label

A floating label appears on top of the input field when focused. Visit FloatLabel documentation for more information.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { FloatLabelModule } from '@exhaustive-ui/core/floatlabel';

@Component({
    template: `
        <div class="card flex flex-wrap justify-center items-end gap-4">
            <p-float-label>
                <p-date-picker [(ngModel)]="value1" inputId="over_label" showIcon iconDisplay="input" />
                <label for="over_label">Over Label</label>
            </p-float-label>
            <p-float-label variant="in">
                <p-date-picker [(ngModel)]="value2" inputId="in_label" showIcon iconDisplay="input" />
                <label for="in_label">In Label</label>
            </p-float-label>
            <p-float-label variant="on">
                <p-date-picker [(ngModel)]="value3" inputId="on_label" showIcon iconDisplay="input" />
                <label for="on_label">On Label</label>
            </p-float-label>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, RouterModule, DatePickerModule, FloatLabelModule]
})
export class DatepickerFloatlabelDemo {
    value1: Date | undefined;

    value2: Date | undefined;

    value3: Date | undefined;
}
```

## Ifta Label

IftaLabel is used to create infield top aligned labels. Visit IftaLabel documentation for more information.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { IftaLabelModule } from '@exhaustive-ui/core/iftalabel';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-ifta-label>
                <p-date-picker [(ngModel)]="value" inputId="date" showIcon iconDisplay="input" />
                <label for="date">Date</label>
            </p-ifta-label>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, RouterModule, DatePickerModule, IftaLabelModule]
})
export class DatepickerIftalabelDemo {
    value: Date | undefined;
}
```

## Clear Icon

When showClear is enabled, a clear icon is displayed to clear the value.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" [showClear]="true" inputStyleClass="w-56" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerCleariconDemo {
    date: Date | undefined;
}
```

## Sizes

DatePicker provides small and large sizes as alternatives to the base.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex flex-col items-center gap-4">
            <p-date-picker [(ngModel)]="value1" size="small" placeholder="Small" showIcon iconDisplay="input" ariaLabel="Small" />
            <p-date-picker [(ngModel)]="value2" placeholder="Normal" showIcon iconDisplay="input" ariaLabel="Normal" />
            <p-date-picker [(ngModel)]="value3" size="large" placeholder="Large" showIcon iconDisplay="input" ariaLabel="Large" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerSizesDemo {
    value1: Date | undefined;

    value2: Date | undefined;

    value3: Date | undefined;
}
```

## Fluid

The fluid prop makes the component take up the full width of its container when set to true.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card">
            <p-date-picker [(ngModel)]="date" fluid ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerFluidDemo {
    date: Date | undefined;
}
```

## Filled

Specify the variant property as filled to display the component with a higher visual emphasis than the default outlined style.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" variant="filled" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerFilledDemo {
    date: Date[] | undefined;
}
```

## Disabled

When disabled is present, the element cannot be edited and focused.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-date-picker [(ngModel)]="date" [disabled]="true" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerDisabledDemo {
    date: Date | undefined;
}
```

## Invalid

The invalid state is applied using the ⁠invalid property to indicate failed validation, which can be integrated with Angular Forms.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';

@Component({
    template: `
        <div class="card flex flex-wrap justify-center gap-4">
            <p-date-picker [(ngModel)]="date1" [invalid]="!date1" placeholder="Date" ariaLabel="Date" />
            <p-date-picker [(ngModel)]="date2" [invalid]="!date2" variant="filled" placeholder="Date" ariaLabel="Date" />
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule]
})
export class DatepickerInvalidDemo {
    date1: Date | undefined;

    date2: Date | undefined;
}
```

## Forms: Template Driven

```typescript
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ToastModule } from '@exhaustive-ui/core/toast';

@Component({
    template: `
        <p-toast />
        <div class="card flex justify-center">
            <form #exampleForm="ngForm" (ngSubmit)="onSubmit(exampleForm)" class="flex flex-col gap-4">
                <div class="flex flex-col gap-1">
                    <p-date-picker name="date" [invalid]="dateModel.invalid && (dateModel.touched || exampleForm.submitted)" #dateModel="ngModel" [(ngModel)]="date" required ariaLabel="Date" />
                    @if (dateModel.invalid && (dateModel.touched || exampleForm.submitted)) {
                        <p-message severity="error" size="small" variant="simple">Date is required.</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, DatePickerModule, MessageModule, ToastModule, ButtonModule],
    providers: [MessageService]
})
export class DatepickerTemplatedrivenformsDemo {
    messageService = inject(MessageService);

    date: Date | undefined;

    onSubmit(form: any) {
        if (form.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            form.resetForm();
        }
    }
}
```

## Reactive Forms

DatePicker can also be used with reactive forms. In this case, the formControlName property is used to bind the component to a form control.

```typescript
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ToastModule } from '@exhaustive-ui/core/toast';

@Component({
    template: `
        <p-toast />
        <div class="card flex justify-center">
            <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                <div class="flex flex-col gap-1">
                    <p-date-picker formControlName="selectedDate" [invalid]="isInvalid('selectedDate')" ariaLabel="Date" />
                    @if (isInvalid('selectedDate')) {
                        <p-message severity="error" size="small" variant="simple">Date is required.</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
    `,
    standalone: true,
    imports: [ReactiveFormsModule, DatePickerModule, MessageModule, ToastModule, ButtonModule],
    providers: [MessageService]
})
export class DatepickerReactiveformsDemo {
    private fb = inject(FormBuilder);

    messageService = inject(MessageService);

    exampleForm: FormGroup | undefined;

    formSubmitted: boolean = false;

    constructor() {
        this.exampleForm = this.fb.group({
            selectedDate: ['', Validators.required]
        });
    }

    onSubmit() {
        this.formSubmitted = true;
        if (this.exampleForm.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.exampleForm.reset();
            this.formSubmitted = false;
        }
    }

    isInvalid(controlName: string) {
        const control = this.exampleForm.get(controlName);
        return control?.invalid && (control.touched || this.formSubmitted);
    }
}
```

## Signal Forms

DatePicker can also be used with Angular Signal Forms , the @angular/forms/signals API of Angular 21 and newer. The form model is a signal, form() declares its validators and the [formField] directive binds the component to a field. The field also sets the invalid and touched states of the component, so it is styled as invalid once the field is touched or the form is submitted, like the messages below.

```typescript
import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';

@Component({
    template: `
        <p-toast />
        <div class="card flex justify-center">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
                <div class="flex flex-col gap-1">
                    <p-date-picker [formField]="exampleForm.selectedDate" ariaLabel="Date" />
                    @let selectedDate = exampleForm.selectedDate();
                    @if (selectedDate.invalid() && selectedDate.touched()) {
                        <p-message severity="error" size="small" variant="simple">Date is required.</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
    `,
    standalone: true,
    imports: [FormField, DatePickerModule, ButtonModule, ToastModule, MessageModule],
    providers: [MessageService]
})
export class DatepickerSignalformsDemo {
    messageService = inject(MessageService);

    model = signal<{ selectedDate: Date | null }>({ selectedDate: null });

    exampleForm = form(this.model, (f) => {
        required(f.selectedDate);
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.exampleForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.exampleForm().reset({ selectedDate: null });
        });
    }
}
```

## Accessibility

Screen Reader Value to describe the component can either be provided via label tag combined with inputId prop or using aria-labelledby , aria-label props. The input element has combobox role in addition to aria-autocomplete as "none", aria-haspopup as "dialog" and aria-expanded attributes. The relation between the input and the popup is created with aria-controls attribute that refers to the id of the popup. The optional DatePicker button requires includes aria-haspopup , aria-expanded for states along with aria-controls to define the relation between the popup and the button. The value to read is retrieved from the chooseDate key of the aria property from the locale API. This label is also used for the aria-label of the popup as well. When there is a value selected, it is formatted and appended to the label to be able to notify users about the current value. Popup has a dialog role along with aria-modal and aria-label . The navigation buttons at the header has an aria-label retrieved from the prevYear , nextYear , prevMonth , nextMonth , prevDecade and nextDecade keys of the locale aria API. Similarly month picker button uses the chooseMonth and year picker button uses the chooseYear keys. Main date table uses grid role that contains th elements with col as the scope along with abbr tag resolving to the full name of the month. Each date cell has an aria-label referring to the full date value. Buttons at the footer utilize their readable labels as aria-label as well. Selected date also receives the aria-selected attribute. Timepicker spinner buttons get their labels for aria-label from the aria locale API using the prevHour , nextHour , prevMinute , nextMinute , prevSecond , nextSecond , am and pm keys. DatePicker also includes a hidden section that is only available to screen readers with aria-live as "polite". This element is updated when the selected date changes to instruct the user about the current date selected. The presets of the range mode are a listbox named by the presetsLabel key of the datePresets locale. The list is a single tab stop placed before the calendar; its options have the option role, aria-selected is true on the preset that matches the value, aria-disabled marks the presets that cannot be picked, and aria-activedescendant follows the preset focused with the keyboard. Picking a preset is announced through a polite live region with the presetSelectedMessage key, such as "Last 7 days: Thursday, 26 November 2026 to Wednesday, 2 December 2026".

## Date Picker

DatePicker is a form component to work with dates.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | DatePickerPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| required | boolean | false | There must be a value (if set). |
| invalid | boolean | false | When present, it specifies that the component should have invalid state style. |
| touched | boolean | undefined | Whether the field has been touched. Signal Forms sets it through  `[formField]` : the invalid style and  `aria-invalid`  then wait until the field is touched, or the form is submitted, like the error messages. Left unset,  `invalid`  applies at once. |
| $invalid | Signal<boolean> | - | The invalid state shown by the component:  `invalid` , once the field is touched when  `touched`  is set; undefined when  `invalid`  is unset. |
| disabled | boolean | false | When present, it specifies that the component should have disabled state style. |
| name | string | undefined | When present, it specifies that the name of the input. |
| fluid | boolean | false | Spans 100% width of the container when enabled. |
| variant | "filled" \| "outlined" | 'outlined' | Specifies the input variant of the component. |
| size | "small" \| "large" | undefined | Specifies the size of the component. |
| inputSize | number | undefined | Specifies the visible width of the input element in characters. |
| pattern | string | undefined | Specifies the value must match the pattern. |
| min | number | undefined | The value must be greater than or equal to the value. |
| max | number | undefined | The value must be less than or equal to the value. |
| step | number | undefined | Unless the step is set to the any literal, the value must be min + an integral multiple of the step. |
| minlength | number | undefined | The number of characters (code points) must not be less than the value of the attribute, if non-empty. |
| maxlength | number | undefined | The number of characters (code points) must not exceed the value of the attribute. |
| inputStyle | { [klass: string]: any } | - | Inline style of the input field. |
| inputId | string | - | Identifier of the focus input to match a label defined for the component. |
| inputStyleClass | string | - | Style class of the input field. |
| placeholder | string | - | Placeholder text for the input. |
| ariaLabelledBy | string | - | Establishes relationships between the component and label(s) where its value should be one or more element IDs. |
| ariaLabel | string | - | Defines a string that labels the input for accessibility. |
| ariaDescribedBy | string | - | Establishes relationships between the input and the element(s) that describe it, as one or more element IDs. |
| iconAriaLabel | string | - | Defines a string that labels the icon button for accessibility. |
| dateFormat | string | - | Format of the date which can also be defined at locale settings. |
| multipleSeparator | string | ',' | Separator for multiple selection mode. |
| rangeSeparator | string | '-' | Separator for joining start and end dates on range selection mode. |
| inline | boolean | false | When enabled, displays the datepicker as inline. Default is false for popup mode. |
| showOtherMonths | boolean | true | Whether to display dates in other months (non-selectable) at the start or end of the current month. To make these days selectable use the selectOtherMonths option. |
| selectOtherMonths | boolean | - | Whether days in other months shown before or after the current month are selectable. This only applies if the showOtherMonths option is set to true. |
| showIcon | boolean | - | When enabled, displays a button with icon next to input. |
| icon | IconValue | - | Icon of the datepicker button: a CSS class such as  `pi pi-calendar` , or an icon of  `@exhaustive-ui/icons`  such as  `calendar` , drawn inline as an svg. |
| readonlyInput | boolean | - | When specified, prevents entering the date manually with keyboard. |
| shortYearCutoff | any | '+10' | The cutoff year for determining the century for a date. |
| hourFormat | string | '24' | Specifies 12 or 24 hour format. |
| timeOnly | boolean | - | Whether to display timepicker only. |
| stepHour | number | 1 | Hours to change per step. |
| stepMinute | number | 1 | Minutes to change per step. |
| stepSecond | number | 1 | Seconds to change per step. |
| showSeconds | boolean | false | Whether to show the seconds in time picker. |
| showOnFocus | boolean | true | When disabled, datepicker will not be visible with input focus. |
| showWeek | boolean | false | When enabled, datepicker will show week numbers. |
| startWeekFromFirstDayOfYear | boolean | false | When enabled, datepicker will start week numbers from first day of the year. |
| showClear | boolean | false | When enabled, a clear icon is displayed to clear the value. |
| dataType | string | 'date' | Type of the value to write back to ngModel, default is date and alternative is string. |
| selectionMode | "multiple" \| "single" \| "range" | 'single' | Defines the quantity of the selection, valid values are "single", "multiple" and "range". |
| maxDateCount | number | - | Maximum number of selectable dates in multiple mode. |
| showButtonBar | boolean | - | Whether to display today and clear buttons at the footer |
| todayButtonStyleClass | string | - | Style class of the today button. |
| clearButtonStyleClass | string | - | Style class of the clear button. |
| autofocus | boolean | - | When present, it specifies that the component should automatically get focus on load. |
| autoZIndex | boolean | true | Whether to automatically manage layering. |
| baseZIndex | number | 0 | Base zIndex value to use in layering. |
| panelStyleClass | string | - | Style class of the datetimepicker container element. |
| panelStyle | any | - | Inline style of the datetimepicker container element. |
| keepInvalid | boolean | false | Keep invalid value when input blur. |
| hideOnDateTimeSelect | boolean | true | Whether to hide the overlay on date selection. |
| touchUI | boolean | - | When enabled, datepicker overlay is displayed as optimized for touch devices. |
| timeSeparator | string | ':' | Separator of time selector. |
| focusTrap | boolean | true | When enabled, can only focus on elements inside the datepicker. |
| tabindex | number | - | Index of the element in tabbing order. |
| minDate | unknown | - | The minimum selectable date: a  `Date` , an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter. |
| maxDate | unknown | - | The maximum selectable date: a  `Date` , an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter. |
| disabledDates | unknown[] | - | Array with dates that should be disabled (not selectable). Each one is a  `Date` , an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter. |
| disabledDays | number[] | - | Array with weekday numbers that should be disabled (not selectable). |
| showTime | boolean | - | Whether to display timepicker. |
| responsiveOptions | DatePickerResponsiveOptions[] | - | An array of options for responsive design. |
| numberOfMonths | number | 1 | Number of months to display. |
| firstDayOfWeek | number | - | Defines the first of the week for various date calculations, 0 for Sunday to 6 for Saturday. Defaults to the  `firstDayOfWeek`  of the translation when the application sets it, otherwise to the first day of the week of the locale. |
| view | DatePickerTypeView | 'date' | Type of view to display, valid values are "date" for datepicker and "month" for month picker. |
| defaultDate | unknown | - | Set the date to highlight on first opening if the field is blank: a  `Date` , an ISO 8601 text, or the value type of the DateAdapter, read in the display zone of the adapter. |
| locale | string | - | Locale of the names of the months and the days and of the first day of the week, when the translation does not set them. Defaults to the locale of the application. |
| appendTo | any | 'self' | Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name). |
| motionOptions | MotionOptions | - | The motion options. |
| presets | (DateRangePresetKey \| DateRangePreset)[] | - | Presets listed next to the calendar when selectionMode is  `range` : keys of built-in presets such as  `today` ,  `last7Days`  or  `lastMonth` , and custom presets with a label and a range. Ignored in the single and multiple selection modes and with timeOnly. Below the calendar on screens narrower than 768px. |
| presetOptions | Signal<DatePickerPresetOption[]> | - | The presets of the list, with their ranges computed for the current day and the first day of the week of the calendar. |
| activePresetKey | Signal<string> | - | Key of the preset that matches the selected range, null when none matches. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| onFocus | event: Event | Callback to invoke on focus of input field. |
| onBlur | event: Event | Callback to invoke on blur of input field. |
| onClose | value: HTMLElement | Callback to invoke when date panel closed. |
| onSelect | value: any | Callback to invoke on date select. |
| onClear | value: any | Callback to invoke when input field cleared. |
| onInput | value: any | Callback to invoke when input field is being typed. |
| onTodayClick | value: any | Callback to invoke when today button is clicked. |
| onClearClick | value: any | Callback to invoke when clear button is clicked. |
| onMonthChange | event: DatePickerMonthChangeEvent | Callback to invoke when a month is changed using the navigators. |
| onYearChange | event: DatePickerYearChangeEvent | Callback to invoke when a year is changed using the navigators. |
| onClickOutside | value: any | Callback to invoke when clicked outside of the date panel. |
| onShow | value: HTMLElement | Callback to invoke when datepicker panel is shown. |
| onPresetSelect | event: DatePickerPresetSelectEvent | Callback to invoke when a preset of the list is picked, after the value is set. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| date | TemplateRef<DatePickerDateTemplateContext> | Custom template for date cells. |
| header | TemplateRef<void> | Custom template for header section. |
| footer | TemplateRef<void> | Custom template for footer section. |
| disabledDate | TemplateRef<DatePickerDisabledDateTemplateContext> | Custom template for disabled date cells. |
| decade | TemplateRef<DatePickerDecadeTemplateContext> | Custom template for decade view. |
| previousicon | TemplateRef<void> | Custom template for previous month icon. |
| nexticon | TemplateRef<void> | Custom template for next month icon. |
| triggericon | TemplateRef<void> | Custom template for trigger icon. |
| clearicon | TemplateRef<void> | Custom template for clear icon. |
| decrementicon | TemplateRef<void> | Custom template for decrement icon. |
| incrementicon | TemplateRef<void> | Custom template for increment icon. |
| inputicon | TemplateRef<DatePickerInputIconTemplateContext> | Custom template for input icon. |
| buttonbar | TemplateRef<DatePickerButtonBarTemplateContext> | Custom template for button bar. |
| preset | TemplateRef<DatePickerPresetTemplateContext> | Custom content of a preset. |

### Methods

| Name | Parameters | Return Type | Description |
|------|------------|-------------|-------------|
| selectPreset | key: string, event: Event | void | Selects a preset of the list by its key. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| root | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the root's DOM element. |
| pcInputText | InputTextPassThrough | Used to pass attributes to the InputText component. |
| dropdown | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the dropdown button's DOM element. |
| dropdownIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the dropdown icon's DOM element. |
| inputIconContainer | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the input icon container's DOM element. |
| inputIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the input icon's DOM element. |
| panel | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the panel's DOM element. |
| content | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the container of the presets and of the calendars, rendered when there are presets. |
| presets | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the container of the presets. |
| presetList | PassThroughOption<HTMLUListElement, I> | Used to pass attributes to the list of the presets. |
| preset | PassThroughOption<HTMLLIElement, I> | Used to pass attributes to a preset of the list. |
| main | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the container of the calendars, the time picker and the button bar, rendered next to the presets. |
| calendarContainer | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the calendar container's DOM element. |
| calendar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the calendar's DOM element. |
| header | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header's DOM element. |
| pcPrevButton | ButtonPassThrough | Used to pass attributes to the previous button component. |
| title | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the title's DOM element. |
| selectMonth | PassThroughOption<HTMLSelectElement, I> | Used to pass attributes to the select month's DOM element. |
| selectYear | PassThroughOption<HTMLSelectElement, I> | Used to pass attributes to the select year's DOM element. |
| decade | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the decade's DOM element. |
| pcNextButton | ButtonPassThrough | Used to pass attributes to the next button component. |
| dayView | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the day view's DOM element. |
| table | PassThroughOption<HTMLTableElement, I> | Used to pass attributes to the table's DOM element. |
| tableHeader | PassThroughOption<HTMLTableSectionElement, I> | Used to pass attributes to the table header's DOM element. |
| tableHeaderRow | PassThroughOption<HTMLTableRowElement, I> | Used to pass attributes to the table header row's DOM element. |
| weekHeader | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the week header's DOM element. |
| weekHeaderLabel | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the week header label's DOM element. |
| tableHeaderCell | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the table header cell's DOM element. |
| weekDayCell | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the week day cell's DOM element. |
| weekDay | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the week day's DOM element. |
| tableBody | PassThroughOption<HTMLTableSectionElement, I> | Used to pass attributes to the table body's DOM element. |
| tableBodyRow | PassThroughOption<HTMLTableRowElement, I> | Used to pass attributes to the table body row's DOM element. |
| weekNumber | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the week number's DOM element. |
| weekLabelContainer | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the week label container's DOM element. |
| dayCell | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the day cell's DOM element. |
| day | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the day's DOM element. |
| monthView | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the month view's DOM element. |
| month | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the month's DOM element. |
| yearView | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the year view's DOM element. |
| year | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the year's DOM element. |
| timePicker | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the time picker's DOM element. |
| hourPicker | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the hour picker's DOM element. |
| hour | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the hour's DOM element. |
| separatorContainer | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the separator container's DOM element. |
| separator | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the separator's DOM element. |
| minutePicker | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the minute picker's DOM element. |
| minute | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the minute's DOM element. |
| secondPicker | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the second picker's DOM element. |
| second | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the second's DOM element. |
| ampmPicker | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the ampm picker's DOM element. |
| ampm | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the ampm's DOM element. |
| buttonbar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the buttonbar's DOM element. |
| pcIncrementButton | ButtonPassThrough | Used to pass attributes to the increment button component. |
| pcDecrementButton | ButtonPassThrough | Used to pass attributes to the decrement button component. |
| pcTodayButton | ButtonPassThrough | Used to pass attributes to the today button component. |
| pcClearButton | ButtonPassThrough | Used to pass attributes to the clear button component. |
| hiddenSelectedDay | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the hidden selected day's DOM element. |
| hiddenMonth | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the hidden month's DOM element. |
| hiddenYear | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the hidden year's DOM element. |
| motion | MotionOptions | Used to pass options to the motion component/directive. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-datepicker | Class name of the root element |
| p-datepicker-input | Class name of the input element |
| p-datepicker-dropdown | Class name of the dropdown element |
| p-datepicker-input-icon-container | Class name of the input icon container element |
| p-datepicker-input-icon | Class name of the input icon element |
| p-datepicker-panel | Class name of the panel element |
| p-datepicker-content | Class name of the container of the presets and of the calendars |
| p-datepicker-presets | Class name of the container of the presets |
| p-datepicker-preset-list | Class name of the list of the presets |
| p-datepicker-preset | Class name of a preset |
| p-datepicker-main | Class name of the container of the calendars next to the presets |
| p-datepicker-calendar-container | Class name of the calendar container element |
| p-datepicker-calendar | Class name of the calendar element |
| p-datepicker-header | Class name of the header element |
| p-datepicker-prev-button | Class name of the previous button element |
| p-datepicker-title | Class name of the title element |
| p-datepicker-select-month | Class name of the select month element |
| p-datepicker-select-year | Class name of the select year element |
| p-datepicker-decade | Class name of the decade element |
| p-datepicker-next-button | Class name of the next button element |
| p-datepicker-day-view | Class name of the day view element |
| p-datepicker-weekheader | Class name of the week header element |
| p-datepicker-weeknumber | Class name of the week number element |
| p-datepicker-weeklabel-container | Class name of the week label container element |
| p-datepicker-weekday-cell | Class name of the week day cell element |
| p-datepicker-weekday | Class name of the week day element |
| p-datepicker-day-cell | Class name of the day cell element |
| p-datepicker-day | Class name of the day element |
| p-datepicker-month-view | Class name of the month view element |
| p-datepicker-month | Class name of the month element |
| p-datepicker-year-view | Class name of the year view element |
| p-datepicker-year | Class name of the year element |
| p-datepicker-time-picker | Class name of the time picker element |
| p-datepicker-hour-picker | Class name of the hour picker element |
| p-datepicker-increment-button | Class name of the increment button element |
| p-datepicker-decrement-button | Class name of the decrement button element |
| p-datepicker-separator | Class name of the separator element |
| p-datepicker-minute-picker | Class name of the minute picker element |
| p-datepicker-second-picker | Class name of the second picker element |
| p-datepicker-ampm-picker | Class name of the ampm picker element |
| p-datepicker-buttonbar | Class name of the buttonbar element |
| p-datepicker-today-button | Class name of the today button element |
| p-datepicker-clear-button | Class name of the clear button element |
| p-datepicker-clear-icon | Class name of the clear icon |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| datepicker.transition.duration | --p-datepicker-transition-duration | Transition duration of root |
| datepicker.panel.background | --p-datepicker-panel-background | Background of panel |
| datepicker.panel.border.color | --p-datepicker-panel-border-color | Border color of panel |
| datepicker.panel.color | --p-datepicker-panel-color | Color of panel |
| datepicker.panel.border.radius | --p-datepicker-panel-border-radius | Border radius of panel |
| datepicker.panel.shadow | --p-datepicker-panel-shadow | Shadow of panel |
| datepicker.panel.padding | --p-datepicker-panel-padding | Padding of panel |
| datepicker.header.background | --p-datepicker-header-background | Background of header |
| datepicker.header.border.color | --p-datepicker-header-border-color | Border color of header |
| datepicker.header.color | --p-datepicker-header-color | Color of header |
| datepicker.header.padding | --p-datepicker-header-padding | Padding of header |
| datepicker.title.gap | --p-datepicker-title-gap | Gap of title |
| datepicker.title.font.weight | --p-datepicker-title-font-weight | Font weight of title |
| datepicker.dropdown.width | --p-datepicker-dropdown-width | Width of dropdown |
| datepicker.dropdown.sm.width | --p-datepicker-dropdown-sm-width | Sm width of dropdown |
| datepicker.dropdown.lg.width | --p-datepicker-dropdown-lg-width | Lg width of dropdown |
| datepicker.dropdown.border.color | --p-datepicker-dropdown-border-color | Border color of dropdown |
| datepicker.dropdown.hover.border.color | --p-datepicker-dropdown-hover-border-color | Hover border color of dropdown |
| datepicker.dropdown.active.border.color | --p-datepicker-dropdown-active-border-color | Active border color of dropdown |
| datepicker.dropdown.border.radius | --p-datepicker-dropdown-border-radius | Border radius of dropdown |
| datepicker.dropdown.focus.ring.width | --p-datepicker-dropdown-focus-ring-width | Focus ring width of dropdown |
| datepicker.dropdown.focus.ring.style | --p-datepicker-dropdown-focus-ring-style | Focus ring style of dropdown |
| datepicker.dropdown.focus.ring.color | --p-datepicker-dropdown-focus-ring-color | Focus ring color of dropdown |
| datepicker.dropdown.focus.ring.offset | --p-datepicker-dropdown-focus-ring-offset | Focus ring offset of dropdown |
| datepicker.dropdown.focus.ring.shadow | --p-datepicker-dropdown-focus-ring-shadow | Focus ring shadow of dropdown |
| datepicker.dropdown.background | --p-datepicker-dropdown-background | Background of dropdown |
| datepicker.dropdown.hover.background | --p-datepicker-dropdown-hover-background | Hover background of dropdown |
| datepicker.dropdown.active.background | --p-datepicker-dropdown-active-background | Active background of dropdown |
| datepicker.dropdown.color | --p-datepicker-dropdown-color | Color of dropdown |
| datepicker.dropdown.hover.color | --p-datepicker-dropdown-hover-color | Hover color of dropdown |
| datepicker.dropdown.active.color | --p-datepicker-dropdown-active-color | Active color of dropdown |
| datepicker.input.icon.color | --p-datepicker-input-icon-color | Color of input icon |
| datepicker.select.month.hover.background | --p-datepicker-select-month-hover-background | Hover background of select month |
| datepicker.select.month.color | --p-datepicker-select-month-color | Color of select month |
| datepicker.select.month.hover.color | --p-datepicker-select-month-hover-color | Hover color of select month |
| datepicker.select.month.padding | --p-datepicker-select-month-padding | Padding of select month |
| datepicker.select.month.border.radius | --p-datepicker-select-month-border-radius | Border radius of select month |
| datepicker.select.year.hover.background | --p-datepicker-select-year-hover-background | Hover background of select year |
| datepicker.select.year.color | --p-datepicker-select-year-color | Color of select year |
| datepicker.select.year.hover.color | --p-datepicker-select-year-hover-color | Hover color of select year |
| datepicker.select.year.padding | --p-datepicker-select-year-padding | Padding of select year |
| datepicker.select.year.border.radius | --p-datepicker-select-year-border-radius | Border radius of select year |
| datepicker.group.border.color | --p-datepicker-group-border-color | Border color of group |
| datepicker.group.gap | --p-datepicker-group-gap | Gap of group |
| datepicker.day.view.margin | --p-datepicker-day-view-margin | Margin of day view |
| datepicker.week.day.padding | --p-datepicker-week-day-padding | Padding of week day |
| datepicker.week.day.font.weight | --p-datepicker-week-day-font-weight | Font weight of week day |
| datepicker.week.day.color | --p-datepicker-week-day-color | Color of week day |
| datepicker.date.hover.background | --p-datepicker-date-hover-background | Hover background of date |
| datepicker.date.selected.background | --p-datepicker-date-selected-background | Selected background of date |
| datepicker.date.range.selected.background | --p-datepicker-date-range-selected-background | Range selected background of date |
| datepicker.date.color | --p-datepicker-date-color | Color of date |
| datepicker.date.hover.color | --p-datepicker-date-hover-color | Hover color of date |
| datepicker.date.selected.color | --p-datepicker-date-selected-color | Selected color of date |
| datepicker.date.range.selected.color | --p-datepicker-date-range-selected-color | Range selected color of date |
| datepicker.date.width | --p-datepicker-date-width | Width of date |
| datepicker.date.height | --p-datepicker-date-height | Height of date |
| datepicker.date.border.radius | --p-datepicker-date-border-radius | Border radius of date |
| datepicker.date.padding | --p-datepicker-date-padding | Padding of date |
| datepicker.date.focus.ring.width | --p-datepicker-date-focus-ring-width | Focus ring width of date |
| datepicker.date.focus.ring.style | --p-datepicker-date-focus-ring-style | Focus ring style of date |
| datepicker.date.focus.ring.color | --p-datepicker-date-focus-ring-color | Focus ring color of date |
| datepicker.date.focus.ring.offset | --p-datepicker-date-focus-ring-offset | Focus ring offset of date |
| datepicker.date.focus.ring.shadow | --p-datepicker-date-focus-ring-shadow | Focus ring shadow of date |
| datepicker.month.view.margin | --p-datepicker-month-view-margin | Margin of month view |
| datepicker.month.padding | --p-datepicker-month-padding | Padding of month |
| datepicker.month.border.radius | --p-datepicker-month-border-radius | Border radius of month |
| datepicker.year.view.margin | --p-datepicker-year-view-margin | Margin of year view |
| datepicker.year.padding | --p-datepicker-year-padding | Padding of year |
| datepicker.year.border.radius | --p-datepicker-year-border-radius | Border radius of year |
| datepicker.buttonbar.padding | --p-datepicker-buttonbar-padding | Padding of buttonbar |
| datepicker.buttonbar.border.color | --p-datepicker-buttonbar-border-color | Border color of buttonbar |
| datepicker.time.picker.padding | --p-datepicker-time-picker-padding | Padding of time picker |
| datepicker.time.picker.border.color | --p-datepicker-time-picker-border-color | Border color of time picker |
| datepicker.time.picker.gap | --p-datepicker-time-picker-gap | Gap of time picker |
| datepicker.time.picker.button.gap | --p-datepicker-time-picker-button-gap | Button gap of time picker |
| datepicker.today.background | --p-datepicker-today-background | Background of today |
| datepicker.today.color | --p-datepicker-today-color | Color of today |
| datepicker.presets.min.width | --p-datepicker-presets-min-width | Min width of presets |
| datepicker.presets.padding | --p-datepicker-presets-padding | Padding of presets |
| datepicker.presets.gap | --p-datepicker-presets-gap | Gap between the presets and the calendars |
| datepicker.presets.list.gap | --p-datepicker-presets-list-gap | Gap between the presets of the list |
| datepicker.presets.border.color | --p-datepicker-presets-border-color | Border color between the presets and the calendars |
| datepicker.preset.padding | --p-datepicker-preset-padding | Padding of preset |
| datepicker.preset.border.radius | --p-datepicker-preset-border-radius | Border radius of preset |
| datepicker.preset.color | --p-datepicker-preset-color | Color of preset |
| datepicker.preset.focus.background | --p-datepicker-preset-focus-background | Focus background of preset |
| datepicker.preset.focus.color | --p-datepicker-preset-focus-color | Focus color of preset |
| datepicker.preset.selected.background | --p-datepicker-preset-selected-background | Selected background of preset |
| datepicker.preset.selected.color | --p-datepicker-preset-selected-color | Selected color of preset |
| datepicker.preset.selected.focus.background | --p-datepicker-preset-selected-focus-background | Selected focus background of preset |
| datepicker.preset.selected.focus.color | --p-datepicker-preset-selected-focus-color | Selected focus color of preset |
| datepicker.preset.focus.ring.width | --p-datepicker-preset-focus-ring-width | Focus ring width of preset |
| datepicker.preset.focus.ring.style | --p-datepicker-preset-focus-ring-style | Focus ring style of preset |
| datepicker.preset.focus.ring.color | --p-datepicker-preset-focus-ring-color | Focus ring color of preset |
| datepicker.preset.focus.ring.offset | --p-datepicker-preset-focus-ring-offset | Focus ring offset of preset |
| datepicker.preset.focus.ring.shadow | --p-datepicker-preset-focus-ring-shadow | Focus ring shadow of preset |

