import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'translation-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The <i>translation</i> property sets the texts of the components, merged into the English defaults, and <i>locale</i> the locale of numbers, dates, plurals and sorting. The <i>&#64;exhaustive-ui/locale</i> package has the translations
                of 62 languages.
            </p>
            <app-code [code]="code" [hideToggleCode]="true"></app-code>
            <p>
                The <a [routerLink]="'/guides/i18n'">Internationalization guide</a> covers the rest: changing the language at runtime, the texts of each component, plurals, dates and time zones, numbers and sorting, right-to-left languages and the
                review status of each language.
            </p>
        </app-docsectiontext>
    `
})
export class TranslationDoc {
    code: Code = {
        typescript: `import { provideExhaustive } from '@exhaustive-ui/core/config';
import { fr } from '@exhaustive-ui/locale/js/fr.js';

provideExhaustive({
    translation: fr,
    locale: 'fr-FR'
})`
    };
}
