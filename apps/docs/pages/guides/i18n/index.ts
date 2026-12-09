import { AppDoc } from '@/components/doc/app.doc';
import { ApiDoc } from '@/doc/guides/i18n/api-doc';
import { ComponentTextsDoc } from '@/doc/guides/i18n/componenttexts-doc';
import { ContributingDoc } from '@/doc/guides/i18n/contributing-doc';
import { DatesDoc } from '@/doc/guides/i18n/dates-doc';
import { LanguagesDoc } from '@/doc/guides/i18n/languages-doc';
import { MessagesDoc } from '@/doc/guides/i18n/messages-doc';
import { NumbersDoc } from '@/doc/guides/i18n/numbers-doc';
import { OverviewDoc } from '@/doc/guides/i18n/overview-doc';
import { QuickStartDoc } from '@/doc/guides/i18n/quickstart-doc';
import { RtlDoc } from '@/doc/guides/i18n/rtl-doc';
import { RuntimeDoc } from '@/doc/guides/i18n/runtime-doc';
import { UpgradingDoc } from '@/doc/guides/i18n/upgrading-doc';
import { Component } from '@angular/core';

@Component({
    selector: 'i18n-demo',
    standalone: true,
    imports: [AppDoc],
    template: `<app-doc
        docTitle="Internationalization - ExhaustiveUI"
        header="Internationalization"
        description="Translate the components, format numbers and dates in the locale and the time zone of your users, and support right-to-left languages."
        [docs]="docs"
        docType="page"
    ></app-doc>`
})
export class I18nDemoComponent {
    docs = [
        { id: 'overview', label: 'Overview', component: OverviewDoc },
        { id: 'quick-start', label: 'Quick Start', component: QuickStartDoc },
        { id: 'runtime', label: 'Changing the Language at Runtime', component: RuntimeDoc },
        { id: 'component-texts', label: 'Translating the Texts of a Component', component: ComponentTextsDoc },
        { id: 'messages', label: 'Messages, Placeholders and Plurals', component: MessagesDoc },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'numbers', label: 'Numbers, Sorting and Search', component: NumbersDoc },
        { id: 'rtl', label: 'Right-to-Left', component: RtlDoc },
        { id: 'languages', label: 'Languages', component: LanguagesDoc },
        { id: 'contributing', label: 'For Contributors', component: ContributingDoc },
        { id: 'api', label: 'API Reference', component: ApiDoc },
        { id: 'upgrading', label: 'Upgrading', component: UpgradingDoc }
    ];
}
