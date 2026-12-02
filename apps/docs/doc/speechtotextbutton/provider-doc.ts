import { Code } from '@/domain/code';
import { Component, signal } from '@angular/core';
import { SpeechToTextButtonModule, SpeechToTextOptions, SpeechToTextProvider, SpeechToTextResult, SpeechToTextSession } from '@exhaustive-ui/core/speechtotextbutton';
import { Observable } from 'rxjs';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

/** A pretend engine that "hears" a fixed sentence, word by word, so the demo works in every browser without a microphone. */
class ScriptedSpeechProvider implements SpeechToTextProvider {
    isSupported() {
        return true;
    }

    start(options: SpeechToTextOptions): SpeechToTextSession {
        const words = 'The quick brown fox jumps over the lazy dog'.split(' ');
        let stopped = false;
        let stop = () => {};
        const results = new Observable<SpeechToTextResult>((subscriber) => {
            let count = 0;
            const timer = setInterval(() => {
                count++;
                const transcript = words.slice(0, count).join(' ');
                const isFinal = count === words.length || stopped;
                if (options.interimResults || isFinal) {
                    subscriber.next({ transcript, isFinal, alternatives: [{ transcript, confidence: isFinal ? 0.95 : 0.6 }] });
                }
                if (isFinal) {
                    clearInterval(timer);
                    subscriber.complete();
                }
            }, 250);
            stop = () => (stopped = true);
            return () => clearInterval(timer);
        });
        return { results, stop: () => stop(), abort: () => stop() };
    }
}

@Component({
    selector: 'provider-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The engine is pluggable. A <i>SpeechToTextProvider</i> has two methods: <i>isSupported()</i>, and <i>start(options)</i>, that returns a session with a <i>results</i> observable, <i>stop()</i> and <i>abort()</i>. Emit interim results
                as often as you like, each one replacing the previous, then each final result once; complete when the engine stops listening, and error with a <i>code</i> such as <i>network</i> or <i>not-allowed</i>. Give it to one button with
                <i>provider</i>, or to the whole application with the <i>SPEECH_TO_TEXT_PROVIDER</i> token.
            </p>
            <p>
                This lets you record with <i>getUserMedia</i> and <i>MediaRecorder</i> and send the audio to your own server, or run a speech model in the browser, for languages or browsers that the Web Speech API does not cover, or to keep the audio
                away from third parties. ExhaustiveUI ships no such engine and needs no account. The demo below uses a pretend engine that types a fixed sentence, so it works everywhere.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-speech-to-text-button [provider]="scripted" [(transcript)]="text" severity="primary" />
            <p class="m-0 min-h-6 max-w-[32rem] text-center">{{ text() }}</p>
        </div>
        <app-code></app-code>
        <app-code [code]="server" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class ProviderDoc {
    scripted = new ScriptedSpeechProvider();

    text = signal('');

    server: Code = {
        typescript: `import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SPEECH_TO_TEXT_PROVIDER, SpeechToTextOptions, SpeechToTextProvider, SpeechToTextResult, SpeechToTextSession } from '@exhaustive-ui/core/speechtotextbutton';
import { Observable } from 'rxjs';

/** Records the microphone and sends the audio to your own transcription endpoint when the user stops. */
@Injectable({ providedIn: 'root' })
export class ServerSpeechProvider implements SpeechToTextProvider {
    private http = inject(HttpClient);

    isSupported() {
        return typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
    }

    start(options: SpeechToTextOptions): SpeechToTextSession {
        let recorder: MediaRecorder | undefined;
        let cancelled = false;
        const results = new Observable<SpeechToTextResult>((subscriber) => {
            const chunks: Blob[] = [];
            navigator.mediaDevices.getUserMedia({ audio: true }).then(
                (stream) => {
                    recorder = new MediaRecorder(stream);
                    recorder.ondataavailable = (event) => chunks.push(event.data);
                    recorder.onstop = () => {
                        stream.getTracks().forEach((track) => track.stop());
                        if (cancelled) return subscriber.complete();
                        const body = new FormData();
                        body.append('audio', new Blob(chunks, { type: recorder!.mimeType }));
                        body.append('lang', options.lang);
                        this.http.post<{ text: string }>('/api/transcribe', body).subscribe({
                            next: ({ text }) => {
                                subscriber.next({ transcript: text, isFinal: true, alternatives: [{ transcript: text, confidence: 1 }] });
                                subscriber.complete();
                            },
                            error: () => subscriber.error({ error: 'network' })
                        });
                    };
                    recorder.start();
                },
                () => subscriber.error({ error: 'not-allowed' })
            );
            return () => recorder?.state === 'recording' && recorder.stop();
        });
        return {
            results,
            stop: () => recorder?.stop(),
            abort: () => {
                cancelled = true;
                recorder?.stop();
            }
        };
    }
}

// for the whole application
providers: [{ provide: SPEECH_TO_TEXT_PROVIDER, useExisting: ServerSpeechProvider }]`
    };
}
