import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { SpeechToTextButtonModule } from '@exhaustive-ui/core/speechtotextbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'language-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>lang</i> is the language of the speech, a BCP 47 tag such as <i>en-US</i>, <i>fr-FR</i> or <i>ja-JP</i>. It defaults to the <i>lang</i> attribute of the document, then to the language of the browser, so a localized application
                usually has nothing to set. The labels of the button are translated separately, see <a href="#labels">Labels</a>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <span id="stt-language-label" class="font-medium">Language of the speech</span>
            <p-select-button [options]="languages" optionLabel="label" optionValue="value" [(ngModel)]="lang" [allowEmpty]="false" ariaLabelledBy="stt-language-label" />
            <p-speech-to-text-button [lang]="lang" [(transcript)]="text" />
            <p class="m-0 min-h-6 max-w-[32rem] text-center" [attr.lang]="lang">{{ text() }}</p>
        </div>
        <app-code></app-code>
    `
})
export class LanguageDoc {
    languages = [
        { label: 'English', value: 'en-US' },
        { label: 'Français', value: 'fr-FR' },
        { label: 'Deutsch', value: 'de-DE' },
        { label: 'Español', value: 'es-ES' }
    ];

    lang = 'en-US';

    text = signal('');
}
