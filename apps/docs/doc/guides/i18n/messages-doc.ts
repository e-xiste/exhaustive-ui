import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'messages-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>Texts that contain a value are messages with placeholders. A translation keeps the placeholders of the English text, in any order: the locale tests of the package fail when a placeholder is missing or renamed.</p>
            <ul>
                <li><i>&#123;0&#125;</i>, <i>&#123;1&#125;</i>: positional values, such as <i>Page &#123;0&#125; of &#123;1&#125;</i>.</li>
                <li><i>&#123;name&#125;</i>: named values, such as <i>&#123;percent&#125; of &#123;parent&#125;</i> in Treemap.</li>
                <li><i>&#123;count, number&#125;</i>: a number formatted for the locale, <i>1 234</i> in French.</li>
            </ul>

            <h3>Plurals</h3>
            <p>
                Texts with a count are ICU <i>plural</i> messages. The branch is chosen with <i>Intl.PluralRules</i> of the locale, and <i>#</i> stands for the count, formatted for the locale. An exact value, such as <i>=0</i>, wins over the
                category.
            </p>
            <app-code [code]="pluralCode" [hideToggleCode]="true"></app-code>
            <p>
                Languages do not have the same categories. English and German have <i>one</i> and <i>other</i>; French puts 0 and 1 in <i>one</i> and has <i>many</i> for large round numbers; Japanese, Chinese and Korean only have <i>other</i>; Polish
                has <i>one</i>, <i>few</i> and <i>many</i>; Arabic has six forms, <i>zero</i>, <i>one</i>, <i>two</i>, <i>few</i>, <i>many</i> and <i>other</i>. The locale files give each language exactly its categories, and a translation of your own
                should do the same.
            </p>
            <app-code [code]="languagesCode" [hideToggleCode]="true"></app-code>

            <h3>select and selectordinal</h3>
            <p>
                <i>select</i> chooses a branch from a value, with <i>other</i> as the fallback, and <i>selectordinal</i> chooses a branch with the ordinal rules of the locale (1st, 2nd, 3rd). Messages can be nested, and <i>plural</i> accepts an
                <i>offset:</i>.
            </p>
            <app-code [code]="selectCode" [hideToggleCode]="true"></app-code>

            <h3>formatMessage</h3>
            <p>
                <i>formatMessage(message, params, locale)</i> of <i>&#64;exhaustive-ui/core/config</i> is the function the components use. It needs no dependency and works in application code, for example to format a text of your own with the locale
                of the components, given by <i>injectLocale()</i>. Its locale is English when omitted, and a placeholder without a value is left as it is.
            </p>
            <app-code [code]="formatCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class MessagesDoc {
    pluralCode: Code = {
        typescript: `provideExhaustive({
    translation: {
        selectionMessage: '{count, plural, =0 {Aucun élément} one {# élément sélectionné} other {# éléments sélectionnés}}'
    }
});`
    };

    languagesCode: Code = {
        typescript: `// pl
'{count, plural, one {Wybrano # element} few {Wybrano # elementy} many {Wybrano # elementów} other {Wybrano # elementu}}'

// ar
'{count, plural, zero {لم يُحدَّد أي عنصر} one {تم تحديد عنصر واحد} two {تم تحديد عنصرين} few {تم تحديد # عناصر} many {تم تحديد # عنصرًا} other {تم تحديد # عنصر}}'`
    };

    selectCode: Code = {
        typescript: `'{kind, select, folder {Folder {name}} other {File {name}}}'
'{rank, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place'
'{count, plural, offset:1 =0 {Nobody} =1 {{name}} one {{name} and # other} other {{name} and # others}}'`
    };

    formatCode: Code = {
        typescript: `import { computed, inject } from '@angular/core';
import { formatMessage, injectLocale } from '@exhaustive-ui/core/config';

formatMessage('{count, plural, one {# file} other {# files}}', { count: 1 }); // '1 file'
formatMessage('{count, plural, one {# fichier} other {# fichiers}}', { count: 0 }, 'fr'); // '0 fichier'
formatMessage('Page {0} of {1}', [2, 10]); // 'Page 2 of 10'

// in a component: the locale of the components
private readonly locale = injectLocale();
readonly summary = computed(() => formatMessage('{count, plural, one {# message} other {# messages}}', { count: this.count() }, this.locale()));`
    };
}
