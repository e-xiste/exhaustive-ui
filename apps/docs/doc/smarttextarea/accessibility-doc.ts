import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                SmartTextarea renders a native <i>textarea</i>, labelled with <i>inputId</i> and a <i>label</i>, <i>ariaLabelledBy</i> or <i>ariaLabel</i>. The textarea is described by a hidden hint, "Suggestions appear as you type. Press Tab to
                accept one, Escape to dismiss it.", added to <i>ariaDescribedBy</i>. The ghost text is hidden from assistive technologies: a polite live region announces each suggestion with its key, such as "Suggestion: your quick answer. Press Tab
                to accept.", and "Suggestion accepted" once accepted. <i>announce</i> turns these announcements off.
            </p>
            <p>
                While a suggestion is shown, the accept key accepts it instead of its usual action, so <i>Tab</i> moves the focus out of the field only when there is no suggestion; choose <i>ArrowRight</i> with <i>acceptKey</i> to keep <i>Tab</i> for
                the focus. No suggestion is asked during an IME composition, nor in a read-only or disabled field, and <i>suggestions</i> turns them off. The ghost text has a 4.5:1 contrast or more in both color schemes, and the texts are translated
                with <i>labels</i>, or for the whole application with the <i>smartTextarea</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive(&#123; translation: &#123; smartTextarea: &#123; accepted: 'Suggestion acceptée' &#125; &#125; &#125;)</i>; the <i>smartTextareaHint</i>, <i>aiSuggestion</i> and <i>aiSuggestionAccepted</i> keys of the
                <i>aria</i> translation still apply when the section does not set them.
            </p>
        </app-docsectiontext>

        <h3>Keyboard Support</h3>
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
                        <td>Accepts the suggestion, or moves the focus when there is none. The <i>acceptKey</i> property changes the key.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Dismisses the suggestion.</td>
                    </tr>
                    <tr>
                        <td>Any other key</td>
                        <td>Types as usual; the suggestion stays while it matches the typed letters.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {}
