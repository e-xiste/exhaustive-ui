import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeechToTextButtonModule } from '@exhaustive-ui/core/speechtotextbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'labels-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The texts of the button, <i>start</i> and <i>stop</i>, the <i>unsupported</i> reason, the <i>listening</i> and <i>stopped</i> announcements and the error messages (<i>notAllowed</i>, <i>noSpeech</i>, <i>network</i>,
                <i>audioCapture</i>, <i>languageNotSupported</i>, <i>unknown</i>) are translated for one button with <i>labels</i>, and for the whole application with the <i>speechToTextButton</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>. The older <i>startDictation</i>, <i>stopDictation</i>, <i>dictationUnsupported</i>, <i>dictationStarted</i> and <i>dictationStopped</i> keys of the
                <i>aria</i> translation still apply below that section. Missing keys keep their English default.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-center justify-center gap-3">
            <p-speech-to-text-button lang="fr-FR" [labels]="{ start: 'Dicter', stop: 'Arrêter la dictée', listening: 'Écoute en cours', stopped: 'Dictée arrêtée', noSpeech: 'Aucune parole détectée' }" />
            <p-speech-to-text-button lang="de-DE" [labels]="{ start: 'Diktieren', stop: 'Diktat beenden', listening: 'Hört zu', stopped: 'Diktat beendet' }" />
        </div>
        <app-code></app-code>
        <app-code [code]="config" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class LabelsDoc {
    config: Code = {
        typescript: `provideExhaustive({
    translation: {
        speechToTextButton: {
            start: 'Dicter',
            stop: 'Arrêter la dictée',
            unsupported: "La dictée n'est pas prise en charge par ce navigateur",
            listening: 'Écoute en cours',
            stopped: 'Dictée arrêtée',
            noSpeech: 'Aucune parole détectée'
        }
    }
});`
    };
}
