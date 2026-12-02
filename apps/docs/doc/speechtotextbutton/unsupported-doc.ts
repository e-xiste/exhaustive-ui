import { Component } from '@angular/core';
import { SpeechToTextButtonModule, SpeechToTextProvider } from '@exhaustive-ui/core/speechtotextbutton';
import { EMPTY } from 'rxjs';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'unsupported-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Chrome, Edge and Safari implement the speech recognition of the Web Speech API; Firefox does not, and neither do some embedded browsers. There, and on the server, the button is disabled, its accessible name says why and a tooltip
                explains it on hover. <i>isSupported</i>, a signal of the component, lets you hide it instead, or show another way to enter the text. This demo simulates a browser without speech recognition.
            </p>
            <p>The browser also needs a secure context, HTTPS or localhost, and the permission to use the microphone: a refusal emits <i>onError</i> with <i>not-allowed</i> and is announced.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-center justify-center gap-4">
            <p-speech-to-text-button [provider]="unsupported" />
            <p-speech-to-text-button [provider]="unsupported" [iconOnly]="true" [rounded]="true" />
            <p-speech-to-text-button #dictation [provider]="unsupported" [iconOnly]="true" variant="outlined" />
            @if (!dictation.isSupported()) {
                <span class="text-sm text-muted-color">Dictation is not available here: type your message instead.</span>
            }
        </div>
        <app-code></app-code>
    `
})
export class UnsupportedDoc {
    // a provider that is never supported, as the browser engine in Firefox
    unsupported: SpeechToTextProvider = {
        isSupported: () => false,
        start: () => ({ results: EMPTY, stop: () => {}, abort: () => {} })
    };
}
