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
            <p>FormField writes the attributes that tie a control to its texts, on the focusable element of the control, and keeps the ones the control or your template already has. With no id to write:</p>
            <ul>
                <li>
                    The control gets an id when it has none. A native field, such as an input, a textarea or the input of a DatePicker, InputNumber or MultiSelect, is named by the <i>label</i> element through <i>for</i>. A composite control, such as
                    the combobox of a Select, gets <i>aria-labelledby</i> pointing to the label, unless it already has one; clicking the label focuses it.
                </li>
                <li>
                    Several checkboxes or radio buttons are wrapped in an element with the <i>group</i> or <i>radiogroup</i> role, named by the label and described by the hint and the errors, while each option keeps its own label. A radiogroup gets
                    <i>aria-required</i> and <i>aria-invalid</i>; a group of checkboxes, which cannot have them, gets a hidden "required" text in its name.
                </li>
                <li><i>aria-describedby</i> lists the hint, the <i>pFormFieldHint</i> elements, the errors while they are shown and the character limit, after the ids the control already had.</li>
                <li>
                    <i>aria-invalid</i> is set while an error is shown, not before, so a field is not read as invalid before the user filled it in. <i>aria-required</i> is set on a required control; the asterisk is hidden from screen readers, so
                    "required" is not read twice.
                </li>
                <li>
                    The errors are in a polite live region that stays in the page, without the alert role: a new error is read once, after what the screen reader is saying, and again with the description of the control when it is focused. The icon of
                    an error is hidden, and the text, not only the color, tells the error.
                </li>
                <li>
                    With a label inside the field, the <i>over</i>, <i>in</i>, <i>on</i> and <i>ifta</i> variants, the label is the same element with the same id, still tied to the control with <i>for</i> or <i>aria-labelledby</i>, and it comes after
                    the control in the page; it stays visible while the field is filled, so the visible name always matches the accessible name. It does not catch clicks, which reach the control under it. A floating label moves up as soon as the
                    control has a placeholder, so they never overlap.
                </li>
                <li>The visible character counter is hidden; the limit is read with the control, and the characters remaining are announced once the user pauses typing.</li>
            </ul>
            <p>
                The texts are translated with the <i>labels</i> input or the <i>formField</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive(&#123; translation: &#123; formField: &#123; optional: 'facultatif' &#125; &#125; &#125;)</i> (the older <i>fieldRequired</i>, <i>fieldOptional</i>, <i>characterLimit</i>, <i>charactersRemaining</i> and
                <i>charactersOver</i> keys of the <i>aria</i> translation still apply below it); the counter texts are ICU plural messages, such as
                <i>&#123;remaining, plural, one &#123;# character remaining&#125; other &#123;# characters remaining&#125;&#125;</i>; the error messages with <i>formErrors</i>, <i>provideFormFieldMessages</i> or <i>errorMessages</i>. When the control
                is not the one FormField finds, the first field of the content, mark it with <i>pFormFieldControl</i>; a control of your own can provide <i>FORM_FIELD_CONTROL</i> to give its focusable element.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>FormField adds no stop to the tab order: the keyboard support is the one of the control.</p>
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
                        <td>Moves focus to the control, which reads its label, its hint and its errors.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>tab</i></td>
                        <td>Moves focus to the previous control; leaving a field marks it as touched and shows its errors.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<!-- written -->
<p-form-field label="Email" hint="We never share it.">
    <input pInputText formControlName="email" />
</p-form-field>

<!-- rendered once the field is touched with an invalid value -->
<label id="pn_id_1_label" for="pn_id_1_control">Email</label>
<input id="pn_id_1_control" aria-describedby="pn_id_1_hint pn_id_1_error" aria-invalid="true" aria-required="true" />
<div id="pn_id_1_hint">We never share it.</div>
<div id="pn_id_1_error" aria-live="polite" aria-atomic="true">Enter a valid email address.</div>`
    };
}
