import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SchedulerEvent, SchedulerLabels, SchedulerModule } from '@exhaustive-ui/core/scheduler';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'locale-doc',
    standalone: true,
    imports: [SchedulerModule, AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                Dates and times are formatted with <i>Intl.DateTimeFormat</i> in the <i>locale</i>, which defaults to the <i>LOCALE_ID</i> of the application; <i>hour12</i> forces a 12 or 24-hour clock. <i>firstDayOfWeek</i>, from 0 for Sunday to 6
                for Saturday, defaults to the <i>firstDayOfWeek</i> of the translation configuration when it is set, otherwise to the first day of the week of the locale (Sunday for English locales), and the Today button to the <i>today</i> text of
                the translation. Every other text, the view names and the screen reader messages included, can be replaced through <i>labels</i>, or for every Scheduler through the <i>scheduler</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which the <i>labels</i> input overrides. The messages with a number of events are ICU plural messages, such as
                <i>{{ '{' }}count, plural, one {{ '{' }}# événement{{ '}' }} other {{ '{' }}# événements{{ '}' }}{{ '}' }}</i
                >, chosen with the plural rules of the locale.
            </p>
            <p>
                The dates are displayed in the time zone of the browser by default; see Dates and time zones to show them in another zone. The time grid follows the clock, so on the days of a daylight saving time change the events stay on their hour
                lines, and a day is always one calendar day when navigating or moving an event.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-scheduler [events]="events" locale="fr-FR" [firstDayOfWeek]="1" [labels]="labels" />
        </div>
        <app-code></app-code>
        <app-docsectiontext>
            <p>The translation configuration sets the first day of the week and the Today text for every Scheduler, DatePicker included, and the <i>scheduler</i> section the texts of every Scheduler.</p>
        </app-docsectiontext>
        <app-code [code]="configCode" [hideToggleCode]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class LocaleDoc {
    labels: Partial<SchedulerLabels> = {
        today: "Aujourd'hui",
        previous: 'Précédent',
        next: 'Suivant',
        views: 'Vue',
        month: 'Mois',
        week: 'Semaine',
        day: 'Jour',
        agenda: 'Agenda',
        allDay: 'Toute la journée',
        more: '+{0} autres',
        moreAriaLabel: '{count, plural, one {# autre événement} other {# autres événements}} le {1}',
        earlierAriaLabel: '{count, plural, one {# événement} other {# événements}} avant {1} le {2}',
        laterAriaLabel: '{count, plural, one {# événement} other {# événements}} après {1} le {2}',
        eventCount: '{count, plural, one {# événement} other {# événements}}',
        noEvents: 'Aucun événement sur cette période',
        weekOf: 'Semaine du {0}',
        moved: '{0} déplacé au {1}',
        editableHint: 'Alt et les flèches déplacent l’événement, Alt Maj et haut ou bas le redimensionnent'
    };

    events: SchedulerEvent[] = [];

    configCode: Code = {
        typescript: `providers: [
    provideExhaustive({
        translation: {
            firstDayOfWeek: 1,
            today: "Aujourd'hui",
            scheduler: { month: 'Mois', week: 'Semaine', eventCount: '{count, plural, one {# événement} other {# événements}}' }
        }
    })
]`
    };

    constructor() {
        const today = new Date();
        const day = (offset: number, hour = 0, minute = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, hour, minute);
        this.events = [
            { id: 1, title: 'Réunion d’équipe', start: day(0, 9), end: day(0, 10) },
            { id: 2, title: 'Déjeuner', start: day(1, 12, 30), end: day(1, 14), color: '#fbbf24' },
            { id: 3, title: 'Congés', start: day(4), end: day(8), allDay: true, color: '#0f766e' }
        ];
    }
}
