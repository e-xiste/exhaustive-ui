import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'filterlocale-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                Filters, typeahead and sorting follow the <i>locale</i> of the configuration, then the <i>LOCALE_ID</i> of the application, unless a component is given its own <i>filterLocale</i>. Texts are compared without case, with the case rules
                of the locale: in <i>tr</i>, <i>I</i> lowers to <i>ı</i> and <i>İ</i> to <i>i</i>. Texts are sorted with <i>Intl.Collator</i>: numbers inside texts are compared by value (<i>item 2</i> before <i>item 10</i>) and letters in the order
                of the locale (<i>é</i> between <i>e</i> and <i>f</i> in French, <i>ä</i> after <i>z</i> in Swedish).
            </p>
            <p>
                Set <i>filterIgnoreAccents</i> to ignore every accent in the text filters and the typeahead of the components, so that typing <i>e</i> finds <i>é</i>. It is off by default: the text match modes of FilterService then keep ignoring the
                accents of the Latin letters only, as they always did, and the typeahead of the lists and menus counts accents.
            </p>
            <p>Numbers are formatted in the same locale, and file sizes with the units of the locale (<i>1,5 Mo</i> in French) unless the locale is English or the translation sets <i>fileSizeTypes</i>.</p>
            <p>See <a [routerLink]="'/guides/i18n'" fragment="numbers">Numbers, sorting and search</a> in the Internationalization guide for the details.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class FilterLocaleDoc {
    code: Code = {
        typescript: `import { ApplicationConfig } from '@angular/core';
import { provideExhaustive } from '@exhaustive-ui/core/config';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({
            locale: 'fr-FR',
            filterIgnoreAccents: true
        })
    ]
};`
    };
}
