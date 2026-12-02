import { Component, signal } from '@angular/core';
import { SpeechToTextButtonModule } from '@exhaustive-ui/core/speechtotextbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                SpeechToTextButton starts a dictation when it is pressed and stops it when it is pressed again, with <i>Escape</i>, or after a pause. What the user says is appended to <i>transcript</i>, a model to bind two-way. It uses the speech
                recognition of the browser, the Web Speech API: no service to set up, no key and no dependency. The browser asks for the microphone the first time.
            </p>
            <p>
                Where the speech is recognized depends on the browser: Chrome and Edge send the audio to the speech service of their vendor, Safari may recognize it on the device. Tell your users when that matters, or bring your own engine with a
                <a href="#provider">custom provider</a>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-speech-to-text-button [(transcript)]="text" />
            <p class="m-0 min-h-6 max-w-[32rem] text-center" aria-live="off">{{ text() || 'Press the button and say something.' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    text = signal('');
}
