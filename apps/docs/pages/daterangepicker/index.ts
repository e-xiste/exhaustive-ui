import { AccessibilityDoc } from '@/doc/daterangepicker/accessibility-doc';
import { BasicDoc } from '@/doc/daterangepicker/basic-doc';
import { ClearDoc } from '@/doc/daterangepicker/clear-doc';
import { CustomPresetsDoc } from '@/doc/daterangepicker/custompresets-doc';
import { DeprecatedDoc } from '@/doc/daterangepicker/deprecated-doc';
import { DisabledDoc } from '@/doc/daterangepicker/disabled-doc';
import { FilledDoc } from '@/doc/daterangepicker/filled-doc';
import { ImportDoc } from '@/doc/daterangepicker/import-doc';
import { InlineDoc } from '@/doc/daterangepicker/inline-doc';
import { InvalidDoc } from '@/doc/daterangepicker/invalid-doc';
import { LabelsDoc } from '@/doc/daterangepicker/labels-doc';
import { MinMaxDoc } from '@/doc/daterangepicker/minmax-doc';
import { MonthsDoc } from '@/doc/daterangepicker/months-doc';
import { PresetsDoc } from '@/doc/daterangepicker/presets-doc';
import { ReactiveFormsDoc } from '@/doc/daterangepicker/reactiveforms-doc';
import { SignalFormsDoc } from '@/doc/daterangepicker/signalforms-doc';
import { SizesDoc } from '@/doc/daterangepicker/sizes-doc';
import { TemplateDoc } from '@/doc/daterangepicker/template-doc';
import { TemplateDrivenFormsDoc } from '@/doc/daterangepicker/templatedrivenforms-doc';
import { TimeDoc } from '@/doc/daterangepicker/time-doc';
import { TimeZonesDoc } from '@/doc/daterangepicker/timezones-doc';
import { PTComponent } from '@/doc/daterangepicker/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular DateRangePicker Component - ExhaustiveUI"
        header="DateRangePicker"
        description="Deprecated, use DatePicker with presets. DateRangePicker selects a range of dates: two months side by side, presets such as Today, Last 7 days or Last month next to them, and an input where the range can be typed. The presets follow the first day of the week of the locale, the active one is highlighted, custom presets can be added, and the value is a [start, end] pair of dates for template-driven, reactive and Signal Forms."
        [docs]="docs"
        [apiDocs]="['DateRangePicker']"
        [ptDocs]="ptComponent"
        themeDocs="daterangepicker"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class DateRangePickerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'deprecated', label: 'Deprecated', component: DeprecatedDoc },
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'presets', label: 'Presets', component: PresetsDoc },
        { id: 'custompresets', label: 'Custom Presets', component: CustomPresetsDoc },
        { id: 'months', label: 'Number of Months', component: MonthsDoc },
        { id: 'minmax', label: 'Min and Max Dates', component: MinMaxDoc },
        { id: 'time', label: 'Time', component: TimeDoc },
        { id: 'inline', label: 'Inline', component: InlineDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'labels', label: 'Labels and Locale', component: LabelsDoc },
        { id: 'timezones', label: 'Dates and time zones', component: TimeZonesDoc },
        { id: 'clear', label: 'Clear', component: ClearDoc },
        { id: 'sizes', label: 'Sizes', component: SizesDoc },
        { id: 'filled', label: 'Filled', component: FilledDoc },
        { id: 'disabled', label: 'Disabled', component: DisabledDoc },
        { id: 'invalid', label: 'Invalid', component: InvalidDoc },
        {
            id: 'forms',
            label: 'Forms',
            children: [
                { id: 'templatedriven', label: 'Template Driven', component: TemplateDrivenFormsDoc },
                { id: 'reactive', label: 'Reactive Forms', component: ReactiveFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
