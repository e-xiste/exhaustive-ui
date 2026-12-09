import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule, type DateRangePickerLabels } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'labels-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The texts of the component, the names of the presets and the announcements included, are merged from the <i>labels</i> input with the English defaults. The names of the days and of the months, the date format and the first day of the
                week come from the locale of the configuration, set with <i>setTranslation</i>; <i>dateFormat</i>, <i>firstDayOfWeek</i> and <i>rangeSeparator</i> override them for one component.
            </p>
            <p>
                To translate every DateRangePicker of the application, set the <i>dateRangePicker</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive({{ '{' }} translation: {{ '{' }} dateRangePicker: {{ '{' }} presetsLabel: 'Périodes', custom: 'Personnalisée' {{ '}' }} {{ '}' }} {{ '}' }})</i>: the <i>labels</i> input wins over it, and it wins over the
                <i>datePresets</i> section shared with DatePicker. A later <i>setTranslation</i> updates the texts at once.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" dateFormat="dd/mm/yy" [firstDayOfWeek]="1" rangeSeparator=" au " [labels]="labels" ariaLabel="Période" />
        </div>
        <app-code></app-code>
    `
})
export class LabelsDoc {
    range: Date[] | null = null;

    labels: Partial<DateRangePickerLabels> = {
        chooseRangeLabel: 'Choisir une période',
        presetsLabel: 'Périodes',
        custom: 'Personnalisée',
        today: "Aujourd'hui",
        last7Days: '7 derniers jours',
        thisWeek: 'Cette semaine',
        thisMonth: 'Ce mois-ci',
        lastMonth: 'Le mois dernier',
        thisYear: 'Cette année',
        rangeSelectedMessage: 'Période choisie : du {0} au {1}',
        presetSelectedMessage: '{2} : du {0} au {1}',
        startSelectedMessage: 'Début le {0}, choisissez la fin',
        clearedMessage: 'Période effacée'
    };
}
