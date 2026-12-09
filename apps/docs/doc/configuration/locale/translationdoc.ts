import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'translation-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>A translation is specified using the translation property during initialization.</p>
            <app-code [code]="code" [hideToggleCode]="true"></app-code>
            <p>
                The names of the keyboard keys written in shortcut hints, such as <i>Ctrl+K</i> in CommandPalette or InlineAIAssist, are shared by every component in the <i>keyNames</i> group: <i>ctrl</i>, <i>alt</i>, <i>shift</i>, <i>meta</i>,
                <i>enter</i>, <i>escape</i>, <i>backspace</i>, <i>delete</i>, <i>tab</i>, <i>space</i>, <i>home</i>, <i>end</i>, <i>pageUp</i>, <i>pageDown</i> and the four arrows. On Apple devices the modifiers are written as the symbols ⌘ ⌃ ⌥ ⇧,
                which are not translated.
            </p>
            <app-code [code]="keyNamesCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class TranslationDoc {
    code: Code = {
        typescript: `provideExhaustive({
    translation: {
        accept: 'Aceptar',
        reject: 'Rechazar',
        //translations
    }
})`
    };

    keyNamesCode: Code = {
        typescript: `provideExhaustive({
    translation: {
        keyNames: { ctrl: 'Strg', shift: 'Umschalt', space: 'Leertaste', escape: 'Esc' }
    }
})`
    };
}
