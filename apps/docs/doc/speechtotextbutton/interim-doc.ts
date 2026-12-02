import { Component, signal } from '@angular/core';
import { SpeechToTextButtonModule, SpeechToTextErrorEvent, SpeechToTextResult } from '@exhaustive-ui/core/speechtotextbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'interim-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                While the user speaks, the engine gives interim results, a guess that changes, then a final result for each phrase. <i>onResult</i> emits both, with <i>transcript</i>, <i>isFinal</i> and up to <i>maxAlternatives</i>
                <i>alternatives</i> with their confidence: each interim result replaces the previous one, a final result is given once. Here the final text is black and the interim one gray. Set <i>interimResults</i> to false to only receive final
                results. <i>continuous</i> keeps listening after a pause, until the button is pressed again.
            </p>
            <p><i>onStart</i>, <i>onEnd</i> with the final transcript and the reason, and <i>onError</i> with a readable message complete the events.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-speech-to-text-button [continuous]="true" [maxAlternatives]="3" (onStart)="log('start')" (onResult)="onResult($event)" (onEnd)="log('end: ' + $event.reason)" (onError)="onError($event)" />
            <p class="m-0 min-h-6 max-w-[32rem] text-center">
                <span>{{ finalText() }}</span>
                @if (interim()) {
                    <span class="text-muted-color italic"> {{ interim() }}</span>
                }
            </p>
            <ul class="m-0 p-0 list-none text-sm text-muted-color text-center">
                @for (entry of events(); track $index) {
                    <li>{{ entry }}</li>
                }
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class InterimDoc {
    finalText = signal('');

    interim = signal('');

    events = signal<string[]>([]);

    onResult(result: SpeechToTextResult) {
        if (result.isFinal) {
            this.finalText.update((text) => (text + ' ' + result.transcript).trim());
            this.interim.set('');
            this.log(`final: "${result.transcript.trim()}" (${result.alternatives.length} alternatives)`);
        } else {
            this.interim.set(result.transcript);
        }
    }

    onError(event: SpeechToTextErrorEvent) {
        this.log(`error: ${event.error}, ${event.message}`);
    }

    log(entry: string) {
        this.events.update((events) => [entry, ...events].slice(0, 5));
    }
}
