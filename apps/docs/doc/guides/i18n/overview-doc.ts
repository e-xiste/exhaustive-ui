import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'overview-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>ExhaustiveUI adapts its components to the language and the region of your users. This guide covers:</p>
            <ul>
                <li>the texts of the components (labels, messages, accessible names and screen reader announcements), set for the whole application or for one component, and changed at runtime;</li>
                <li>plurals, with ICU messages that follow the plural rules of each language;</li>
                <li>dates and time zones, through a <i>DateAdapter</i> that decides the type of the values and the zone the dates are shown in;</li>
                <li>numbers, sorting and search, with the rules of the locale (accents, the Turkish i, numbers inside texts);</li>
                <li>right-to-left languages;</li>
                <li>the 62 languages of <i>&#64;exhaustive-ui/locale</i>, their review status and how to contribute.</li>
            </ul>
            <p>
                Without any setup, the texts are in English and numbers, dates and plurals follow the <i>LOCALE_ID</i> of the application, <i>en-US</i> by default. An English application needs nothing from this guide; the rest of the world needs one
                line of configuration.
            </p>
        </app-docsectiontext>
    `
})
export class OverviewDoc {}
