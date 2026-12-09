import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'dates-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <h3>The DateAdapter</h3>
            <p>
                The date components read and write their values through the <i>DateAdapter</i> of the application, from <i>&#64;exhaustive-ui/core/date</i>. The adapter decides two things: the type of the values in the model (a <i>Date</i>, an ISO
                8601 text or a Luxon <i>DateTime</i>), and the zone the dates are shown and typed in. A component keeps its own calendar logic and calls the adapter at its edges:
            </p>
            <ol>
                <li><i>deserialize</i> reads the value of the model: a value of the adapter, a <i>Date</i>, an ISO 8601 text or a timestamp;</li>
                <li><i>toParts</i> gives its date and time on the wall clock of the display zone, which the component shows;</li>
                <li><i>fromParts</i> turns what the user picks back into a value, and <i>serialize</i> into the value written to the model and to the outputs.</li>
            </ol>
            <p>
                An ISO text with an offset or <i>Z</i>, such as <i>2026-12-09T23:00:00Z</i>, is an instant. Without an offset, it is a date and time on the wall clock of the display zone, and a date alone, such as <i>2026-12-09</i>, is midnight in
                that zone. Every component accepts all these forms as input, whatever the adapter writes.
            </p>

            <h3>The native adapter</h3>
            <p>
                <i>NativeDateAdapter</i> is the default: without any provider, the values are <i>Date</i> objects shown in the zone of the device, as before. <i>provideNativeDateAdapter</i> sets its two options: <i>zone</i>, <i>'local'</i> (the
                default) or <i>'utc'</i>, and <i>valueType</i>, the type written to the model:
            </p>
            <ul>
                <li><i>'date'</i> (the default): a <i>Date</i> object;</li>
                <li><i>'iso'</i>: an ISO 8601 instant in UTC, such as <i>2026-12-09T23:00:00.000Z</i>;</li>
                <li><i>'isoDate'</i>: the calendar date in the display zone, such as <i>2026-12-10</i>, for fields without time, such as a birth date.</li>
            </ul>
            <app-code [code]="nativeCode" [hideToggleCode]="true"></app-code>

            <h3>The Luxon adapter</h3>
            <p>
                To show the dates in any IANA zone, such as the zone of the user's profile rather than the zone of the device, use the Luxon adapter of the <i>&#64;exhaustive-ui/core/date/luxon</i> entry point. Luxon is an optional dependency:
                install it, with its types.
            </p>
            <app-code [code]="luxonInstallCode" [hideToggleCode]="true"></app-code>
            <p>
                <i>provideLuxonDateAdapter</i> takes a <i>zone</i>, <i>'local'</i> by default, <i>'utc'</i> or an IANA name such as <i>Europe/Paris</i>, and a <i>valueType</i>: <i>'iso'</i> by default (an ISO instant in UTC, ready to be stored as
                is), <i>'isoDate'</i>, <i>'datetime'</i> (a Luxon <i>DateTime</i> in the display zone) or <i>'date'</i>. A zone that Luxon does not know throws at startup.
            </p>
            <app-code [code]="luxonCode" [hideToggleCode]="true"></app-code>
            <p>When the zone comes from the signed-in user, create the adapter in a factory:</p>
            <app-code [code]="factoryCode" [hideToggleCode]="true"></app-code>

            <h3>Recipe: dates stored in UTC</h3>
            <p>
                A common setup: the database and the API store instants in UTC, and each user sees them in their own zone. With the Luxon adapter and <i>valueType: 'iso'</i>, the ISO texts of the API go to the components as they are, and what the
                components write back is ready to be sent: there is no conversion in the application code.
            </p>
            <app-code [code]="recipeConfigCode" [hideToggleCode]="true"></app-code>
            <p>A form with a DatePicker: the API returns <i>2026-12-09T23:00:00Z</i>, a user in Paris sees December 10 at 00:00, picks December 15 at 09:30, and the form holds <i>2026-12-15T08:30:00.000Z</i>.</p>
            <app-code [code]="recipeFormCode" [hideToggleCode]="true"></app-code>
            <p>A Scheduler with the same values: the events of the API are shown on the wall clock of the user, and a moved event comes back as ISO instants in UTC. <i>SchedulerEvent&lt;string&gt;</i> types the events as ISO texts.</p>
            <app-code [code]="recipeSchedulerCode" [hideToggleCode]="true"></app-code>
            <p>For a field without time, such as a birth date, <i>valueType: 'isoDate'</i> keeps the calendar date the user picked, <i>2026-12-10</i>, with no zone to shift it by a day.</p>

            <h3>Names of the months and the days, first day of the week</h3>
            <p>The names of the months and the days and the first day of the week come, for each of them:</p>
            <ul>
                <li>from the translation, when the application set it (a locale file, <i>provideExhaustive</i> or <i>setTranslation</i>);</li>
                <li>otherwise from <i>Intl</i>, in the locale of the component, so a <i>fr-FR</i> application gets French names and weeks starting on Monday without a locale file.</li>
            </ul>
            <p>
                English locales keep the English texts and the first day of the translation, Sunday unless set, so English applications see no change: an <i>en-GB</i> application sets <i>firstDayOfWeek: 1</i> (the <i>en-GB</i> locale file does). A
                <i>firstDayOfWeek</i> input on DatePicker or Scheduler wins over both. The components with a calendar read these names the same way, through <i>injectDateNames</i>, so they agree.
            </p>
            <app-code [code]="namesCode" [hideToggleCode]="true"></app-code>

            <h3>Components that use the adapter</h3>
            <ul>
                <li>DatePicker and DateRangePicker: the model, the limits, the disabled dates, the presets, today and the outputs.</li>
                <li>Scheduler: the events, the <i>date</i> input, today, the current time line and every output.</li>
                <li>CalendarHeatmap: the data is grouped by calendar day in the display zone.</li>
                <li>FormField and FormRenderer: the dates of the error messages, and the date, date range and time fields of FormRenderer.</li>
                <li>FilterBuilder and the column filters of Table: date operands and comparisons by calendar day in the display zone.</li>
                <li>Chat, FileManager, JsonViewer (with its <i>dateFormat</i> input) and StampDesigner: the dates they show.</li>
                <li>SmartPasteButton: "today" and the dates it fills; the Excel export (<i>&#64;exhaustive-ui/core/xlsx</i>) with its <i>dateAdapter</i> option, which Table passes.</li>
            </ul>
            <p>Each of these pages has a "Dates and time zones" section with its own example.</p>

            <h3>Limits</h3>
            <ul>
                <li>
                    The calendars are Gregorian. A locale whose default calendar is another one, such as <i>fa-IR</i> (Persian) or <i>ar-SA</i> (Hijri), can give month names of that calendar to a Gregorian grid: add the <i>-u-ca-gregory</i> extension
                    to the locale, such as <i>fa-IR-u-ca-gregory</i>, or set the names in the translation, as the locale files do.
                </li>
                <li>
                    DatePicker, DateRangePicker and Scheduler keep their calendar logic on <i>Date</i> objects that hold the wall clock of the display zone in the zone of the device. A wall-clock time that does not exist in the zone of the device,
                    such as 02:30 on the night its clocks go forward, can move by an hour, even when the display zone has no change that night. Dates without a time are only concerned in the few zones whose clocks change at midnight.
                </li>
                <li>FilterService used on its own compares days in the zone of the device, as it cannot inject the adapter; Table converts the values to the display zone before calling it.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class DatesDoc {
    nativeCode: Code = {
        typescript: `import { ApplicationConfig } from '@angular/core';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';

export const appConfig: ApplicationConfig = {
    providers: [provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })]
};`
    };

    luxonInstallCode: Code = {
        command: `npm install luxon
npm install --save-dev @types/luxon`
    };

    luxonCode: Code = {
        typescript: `import { ApplicationConfig } from '@angular/core';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';

export const appConfig: ApplicationConfig = {
    providers: [provideLuxonDateAdapter({ zone: 'Europe/Paris' })]
};

// the model holds '2026-12-09T23:00:00Z': the components show December 10, 00:00,
// and write back '2026-12-09T23:00:00.000Z'`
    };

    factoryCode: Code = {
        typescript: `import { inject } from '@angular/core';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { LuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';

providers: [
    {
        provide: DateAdapter,
        // UserProfile is a service of your application
        useFactory: () => new LuxonDateAdapter({ zone: inject(UserProfile).timeZone ?? 'local' })
    }
]`
    };

    recipeConfigCode: Code = {
        typescript: `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({ locale: 'fr-FR' }),
        // shown in Paris, written as ISO instants in UTC (the default valueType)
        provideLuxonDateAdapter({ zone: 'Europe/Paris' })
    ]
};`
    };

    recipeFormCode: Code = {
        typescript: `import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Button } from '@exhaustive-ui/core/button';
import { DatePicker } from '@exhaustive-ui/core/datepicker';

interface Meeting {
    id: number;
    title: string;
    start: string; // '2026-12-09T23:00:00Z'
}

@Component({
    selector: 'app-meeting-form',
    imports: [ReactiveFormsModule, DatePicker, Button],
    template: '<form [formGroup]="form" (ngSubmit)="save()"><p-datepicker formControlName="start" [showTime]="true" /><p-button type="submit" label="Save" /></form>'
})
export class MeetingForm {
    private readonly http = inject(HttpClient);

    readonly form = new FormGroup({ start: new FormControl<string | null>(null) });

    load(meeting: Meeting) {
        // the ISO text of the API goes to the DatePicker as it is
        this.form.patchValue({ start: meeting.start });
    }

    save() {
        // an ISO instant in UTC, such as '2026-12-15T08:30:00.000Z'
        this.http.patch('/api/meetings/1', { start: this.form.value.start }).subscribe();
    }
}`
    };

    recipeSchedulerCode: Code = {
        typescript: `import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Scheduler, SchedulerEvent, SchedulerEventChangeEvent } from '@exhaustive-ui/core/scheduler';

@Component({
    selector: 'app-planning',
    imports: [Scheduler],
    template: '<p-scheduler [events]="events()" view="week" [editable]="true" (onEventChange)="move($event)" />'
})
export class Planning {
    private readonly http = inject(HttpClient);

    // [{ id: 1, title: 'Review', start: '2026-12-09T08:00:00Z', end: '2026-12-09T09:00:00Z' }]: shown from 09:00 to 10:00 in Paris
    readonly events = toSignal(this.http.get<SchedulerEvent<string>[]>('/api/events'), { initialValue: [] });

    move({ event, start, end }: SchedulerEventChangeEvent<string>) {
        // start and end are ISO instants in UTC, such as '2026-12-09T08:30:00.000Z'
        this.http.patch('/api/events/' + event.id, { start, end }).subscribe();
    }
}`
    };

    namesCode: Code = {
        typescript: `// en-GB: English names, weeks starting on Monday
provideExhaustive({ locale: 'en-GB', translation: { firstDayOfWeek: 1 } });

// de-DE without a locale file: German names and Monday, from Intl
provideExhaustive({ locale: 'de-DE' });`
    };
}
