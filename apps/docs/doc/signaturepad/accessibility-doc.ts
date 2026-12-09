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
                Drawing needs a pointer, so the signature can also be typed: the Draw and Type tabs follow the tabs pattern, and the Type tab shows a labelled text field, whose name is drawn in a handwriting font and exported like a drawn signature.
                Keep <i>allowTyping</i> on when a signature is required, so that keyboard and screen reader users can sign too.
            </p>
            <p>
                The component is a group named "Signature", or by <i>ariaLabel</i> or <i>ariaLabelledBy</i>. The pad is an image whose name tells its status, "Signature pad, empty", "Signature pad, signed" or "Signature pad, typed signature: Ada
                Lovelace", and which is described by instructions. A polite live region announces "Signature added", "Signature cleared", "Last stroke undone" and "Stroke restored". The undo and redo buttons have a name and a tooltip, and
                <i>aria-keyshortcuts</i>; buttons that can not act yet stay focusable with <i>aria-disabled</i>. <i>aria-invalid</i> follows the invalid state and <i>aria-required</i> is set on the typed field. Every text can be translated with
                <i>labels</i>, or for the whole application with the <i>signaturePad</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive(&#123; translation: &#123; signaturePad: &#123; clear: 'Effacer' &#125; &#125; &#125;)</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Tabs Keyboard Support</h3>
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
                        <td>Moves focus to the active tab, then to the typed field in the Type tab, then to the toolbar.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i> / <i>right arrow</i></td>
                        <td>Selects the previous or next tab, reversed in right-to-left layouts.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Selects the first or the last tab.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Toolbar Keyboard Support</h3>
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
                        <td>Moves focus into the toolbar, on the last button used, and out of it.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i> / <i>right arrow</i></td>
                        <td>Moves focus to the previous or next button, reversed in right-to-left layouts.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves focus to the first or the last button.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Runs the focused button.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>z</i></td>
                        <td>Undoes the last stroke, when the focus is in the component, outside the typed field.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>y</i> / <i>ctrl</i> + <i>shift</i> + <i>z</i></td>
                        <td>Redoes the last undone stroke. On macOS, ⌘ works like ctrl.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<label id="signature-label">Signature of the buyer</label>
<p-signature-pad ariaLabelledBy="signature-label" [labels]="{ pad: 'Zone de signature', empty: 'vide', signed: 'signée', draw: 'Dessiner', type: 'Saisir' }" />`
    };
}
