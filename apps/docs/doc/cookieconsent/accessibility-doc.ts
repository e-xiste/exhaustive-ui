import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                The <i>bar</i> layout is a <i>region</i> landmark named by its title and described by its message: it never takes the focus, so it does not interrupt a visitor who is reading. Place <i>p-cookie-consent</i> first in the root template
                so that the banner is also the first stop of the tab order. The <i>box</i> layout is a non-modal <i>dialog</i> with the same name and description. The <i>modal</i> layout is a modal dialog with <i>aria-modal</i>: it moves the focus to
                itself, keeps it inside until the visitor chooses and gives it back afterwards. The <i>inline</i> mode never moves nor traps the focus.
            </p>
            <p>
                The preferences are a modal dialog named by their title, which receives the focus. Each category has a button with <i>aria-expanded</i> and <i>aria-controls</i> that shows its description and its services, and a switch with the
                <i>switch</i> role named by the visible label of the category; the switch of a required category is checked, disabled and followed by the <i>Always active</i> text. The services table has a caption and column and row headers. When the
                choice is saved, a polite live region announces it, and the focus goes back to where it was before, or to the reopen button. The reopen button is named by the <i>reopen</i> label.
            </p>
            <p>The three answers are real buttons with the same style, size and level, so that no choice is pushed by its looks, and every text meets a contrast of 4.5:1 in light and dark mode. All the texts can be translated.</p>
        </app-docsectiontext>

        <h3>Banner Keyboard Support</h3>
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
                        <td>Moves through the policy link and the three buttons. In the modal layout, the focus stays in the banner.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Accepts all, rejects all or opens the preferences.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Preferences Keyboard Support</h3>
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
                        <td><i>tab</i> / <i>shift</i> + <i>tab</i></td>
                        <td>Moves through the close button, the category buttons, the switches and the footer buttons; the focus stays in the dialog.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Expands or collapses a category, or activates a button.</td>
                    </tr>
                    <tr>
                        <td><i>space</i></td>
                        <td>Turns the focused switch on or off.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes the preferences without saving and returns to the banner or to the element that opened them.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {}
