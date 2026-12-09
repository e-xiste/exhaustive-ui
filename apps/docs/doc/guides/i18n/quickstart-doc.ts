import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'quickstart-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>The translations of every text of the library are published in the <i>&#64;exhaustive-ui/locale</i> package.</p>
            <app-code [code]="installCode" [hideToggleCode]="true"></app-code>
            <p>Pass a translation and a locale to <i>provideExhaustive</i>:</p>
            <app-code [code]="configCode" [hideToggleCode]="true"></app-code>
            <p>The two options do different things:</p>
            <ul>
                <li><i>translation</i> holds the texts: labels, messages, accessible names, the names of the months and the days, the date format of DatePicker and the first day of the week. It is merged into the English defaults, key by key.</li>
                <li>
                    <i>locale</i>, a BCP 47 tag such as <i>fr-FR</i>, drives what <i>Intl</i> computes: numbers, plural forms, dates formatted by the components, sorting and text matching. Without it, the components use the <i>LOCALE_ID</i> of the
                    application.
                </li>
            </ul>
            <p>The package also exports every language at once, and the raw JSON files, where the texts sit under the language code:</p>
            <app-code [code]="importsCode" [hideToggleCode]="true"></app-code>

            <h3>LOCALE_ID and registerLocaleData</h3>
            <p>
                <i>LOCALE_ID</i> is the locale of Angular: its pipes (<i>DatePipe</i>, <i>DecimalPipe</i>, <i>CurrencyPipe</i>) and its own i18n read it, and <i>registerLocaleData</i> gives those pipes the data of a locale other than <i>en-US</i>.
                ExhaustiveUI does not use the locale data of Angular: it formats with the <i>Intl</i> API of the browser, so <i>registerLocaleData</i> is only needed for the Angular pipes of your own templates.
            </p>
            <p>
                <i>LOCALE_ID</i> is the fallback of <i>locale</i>. When the language is chosen at build time, setting <i>LOCALE_ID</i> is enough for the formats of both Angular and ExhaustiveUI. <i>LOCALE_ID</i> is read once at startup, so an
                application that changes its language at runtime sets <i>locale</i> instead, which is a signal (see the next section).
            </p>
            <app-code [code]="localeIdCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class QuickStartDoc {
    installCode: Code = {
        command: `npm install @exhaustive-ui/locale`
    };

    configCode: Code = {
        typescript: `import { ApplicationConfig } from '@angular/core';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { fr } from '@exhaustive-ui/locale/js/fr.js';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({
            translation: fr,
            locale: 'fr-FR'
        })
    ]
};`
    };

    importsCode: Code = {
        typescript: `import { all } from '@exhaustive-ui/locale';
import de from '@exhaustive-ui/locale/de.json';

provideExhaustive({ translation: all.de });
provideExhaustive({ translation: de.de });`
    };

    localeIdCode: Code = {
        typescript: `import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { ApplicationConfig, LOCALE_ID } from '@angular/core';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { fr } from '@exhaustive-ui/locale/js/fr.js';

// for the Angular pipes only
registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
    providers: [
        // Angular pipes, and the fallback locale of the components
        { provide: LOCALE_ID, useValue: 'fr-FR' },
        // the texts of the components
        provideExhaustive({ translation: fr })
    ]
};`
    };
}
