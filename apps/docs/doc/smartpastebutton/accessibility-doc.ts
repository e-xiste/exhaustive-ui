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
                SmartPasteButton is a native <i>button</i> named by its text, "Smart paste", which becomes its <i>aria-label</i> with <i>iconOnly</i>; its icon is hidden from assistive technologies. While the form is filled, the button reads "Stop"
                and the component is <i>aria-busy</i>. A polite live region then announces the result, such as "4 fields filled: Full name, Company, Email, Phone", or the error, which is also shown next to the button with a retry button.
            </p>
            <p>
                The paste dialog and the preview dialog are native modal dialogs, named by their title and described by their instructions; the focus moves into them and returns to the button when they close. In the preview, each value is a checkbox
                labelled by the name of the field and the value, with the value it replaces. The fields that were filled are marked with a <i>data-p-smart-pasted</i> attribute, highlighted until they are edited. The texts are translated with
                <i>labels</i>, or for the whole application with the <i>smartPasteButton</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive(&#123; translation: &#123; smartPasteButton: &#123; label: 'Collage intelligent' &#125; &#125; &#125;)</i>; <i>filled</i> is an ICU plural message of <i>count</i> and <i>fields</i>. The <i>smartPaste</i> and
                <i>smartPasteFilled</i> keys of the <i>aria</i> translation still apply when the section does not set them.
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
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Fills the form from the clipboard, or stops the request while it runs.</td>
                    </tr>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves through the text area, the checkboxes and the buttons of a dialog.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes a dialog without filling the form.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {}
