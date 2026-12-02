import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                The same entry point exports the <i>SpeechToText</i> directive, that marks the field the button writes into, the <i>SPEECH_TO_TEXT_PROVIDER</i> token and <i>WebSpeechToTextProvider</i>, the default engine, to bring your own speech
                recognition.
            </p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { SpeechToText, SpeechToTextButton } from '@exhaustive-ui/core/speechtotextbutton';`
    };
}
