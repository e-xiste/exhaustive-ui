import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'componenttexts-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The translation has a section per component, named after it in camel case: <i>treemap</i>, <i>fileManager</i>, <i>scheduler</i>, <i>dateRangePicker</i>... A section only needs the texts to change; the others keep their translation or
                their English default. The keys of a section are those of the <i>labels</i> input of the component, listed in its API and on the accessibility section of its page.
            </p>
            <app-code [code]="sectionCode" [hideToggleCode]="true"></app-code>
            <p>The <i>labels</i> input changes the texts of one instance. It also takes a partial object, and nested groups, such as the operators of FilterBuilder, are merged key by key too.</p>
            <app-code [code]="labelsCode" [hideToggleCode]="true"></app-code>

            <h3>Order of priority</h3>
            <p>For each text, a component takes the first value set in this order:</p>
            <ol>
                <li>its <i>labels</i> input;</li>
                <li>its section of the translation, from <i>provideExhaustive</i> or <i>setTranslation</i>;</li>
                <li>the older flat keys of the translation that the component read before it had a section, when there is one;</li>
                <li>its English default.</li>
            </ol>
            <p>An <i>undefined</i> value never hides a text, so a <i>labels</i> object built from optional fields is safe.</p>

            <h3>Flat keys</h3>
            <p>
                The components inherited from PrimeNG read flat keys at the root of the translation: <i>emptyMessage</i>, <i>emptyFilterMessage</i>, <i>selectionMessage</i>, <i>accept</i>, <i>reject</i>, <i>choose</i>, <i>upload</i>, the filter
                operators (<i>startsWith</i>, <i>contains</i>...), the date texts (<i>dayNames</i>, <i>monthNames</i>, <i>dateFormat</i>, <i>firstDayOfWeek</i>...), and the accessible names of the <i>aria</i> group (<i>aria.close</i>,
                <i>aria.nextPageLabel</i>...). Several components read the same flat key: <i>emptyMessage</i> is the empty text of Select, MultiSelect, Listbox, AutoComplete and the others. The full list is the
                <a [routerLink]="'/configuration'" fragment="api">locale API</a> of the Configuration page.
            </p>
            <p>
                Some newer components fall back on a flat key that they read before their section existed, such as CopyButton on <i>aria.copy</i> or SpeechToTextButton on <i>startDictation</i>. Those keys still work, below the section. A few singular
                texts, such as <i>changeCountOne</i> of DiffViewer or <i>oneItem</i> of JsonViewer, are deprecated now that the count texts are plural messages; they still win when an application sets them.
            </p>
            <app-code [code]="flatCode" [hideToggleCode]="true"></app-code>

            <h3>Key names</h3>
            <p>
                The names of the keyboard keys written in shortcut hints and key caps, such as <i>Ctrl+K</i> in CommandPalette or InlineAIAssist, are shared by every component in the <i>keyNames</i> group: <i>ctrl</i>, <i>alt</i>, <i>shift</i>,
                <i>meta</i>, <i>enter</i>, <i>escape</i>, <i>backspace</i>, <i>delete</i>, <i>tab</i>, <i>space</i>, <i>home</i>, <i>end</i>, <i>pageUp</i>, <i>pageDown</i> and the four arrows. On Apple devices the modifiers are written as the
                symbols ⌘ ⌃ ⌥ ⇧, which are not translated.
            </p>
            <app-code [code]="keyNamesCode" [hideToggleCode]="true"></app-code>

            <h3>Editor</h3>
            <p>
                The texts that the Quill theme of Editor draws with CSS, such as the link tooltip ("Visit URL:", "Edit", "Remove", "Save"), the heading levels and the Small, Large and Huge sizes, are in the <i>editor</i> section like its other texts
                (<i>visitUrl</i>, <i>edit</i>, <i>remove</i>, <i>save</i>, <i>enterLink</i>, <i>enterFormula</i>, <i>enterVideo</i>, <i>headingLevel</i>, <i>small</i>, <i>large</i>, <i>huge</i>): the component hands them to its styles through CSS
                custom properties, so they follow the translation too.
            </p>
        </app-docsectiontext>
    `
})
export class ComponentTextsDoc {
    sectionCode: Code = {
        typescript: `provideExhaustive({
    translation: {
        treemap: { root: 'Tout' },
        fileManager: { root: 'Accueil' },
        filterBuilder: { and: 'ET', operators: { contains: 'Contient' } }
    }
});`
    };

    labelsCode: Code = {
        html: `<p-treemap [value]="disk" [labels]="{ root: 'Tout', empty: 'Aucune donnée' }" />`
    };

    keyNamesCode: Code = {
        typescript: `provideExhaustive({
    translation: {
        keyNames: { ctrl: 'Strg', shift: 'Umschalt', space: 'Leertaste', escape: 'Esc' }
    }
});`
    };

    flatCode: Code = {
        typescript: `provideExhaustive({
    translation: {
        emptyMessage: 'Aucun résultat',
        aria: { close: 'Fermer' }
    }
});`
    };
}
