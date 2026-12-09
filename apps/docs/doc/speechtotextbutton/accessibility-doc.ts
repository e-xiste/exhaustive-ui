import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                SpeechToTextButton is a native <i>button</i> that works as a toggle: <i>aria-pressed</i> is true while it listens. Its visible text, "Start dictation" then "Stop dictation", is its accessible name; with <i>iconOnly</i>, the same text
                becomes its <i>aria-label</i>. <i>ariaLabel</i> gives a more precise name while idle, such as "Dictate the message"; when the text is visible, it has to contain it, so that voice control users can say what they see. The icons are
                hidden from assistive technologies.
            </p>
            <p>
                A polite live region announces "Listening" when the dictation starts, "Dictation stopped" when it ends and a readable message on an error, such as "Microphone access was denied", without moving the focus. Announcing the text itself is
                left to the field it is written into. When speech recognition is not supported, the button is disabled and its accessible name ends with the reason. The texts are translated with <i>labels</i> or the <i>speechToTextButton</i> section
                of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>.
            </p>
            <p>
                The pulsing ring around the button while listening is not the only sign of the state, which the stop icon, the text and <i>aria-pressed</i> also give; when the user prefers reduced motion, the ring stays still. The error icon of text
                and outlined buttons has a 3:1 contrast or more in both color schemes.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The button is in the tab order and keeps the focus during the dictation.</p>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves focus to the button.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Starts the dictation, or stops it while listening.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Stops the dictation, on the button or in the field that has the <i>pSpeechToText</i> directive. When idle, it hides the tooltip.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-speech-to-text-button [iconOnly]="true" ariaLabel="Dictate the message" [tooltip]="true" />

<label for="notes">Notes</label>
<textarea id="notes" pSpeechToText #notes="pSpeechToText"></textarea>
<p-speech-to-text-button [for]="notes" />`
    };
}
