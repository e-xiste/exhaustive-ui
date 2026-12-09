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
                FormRenderer renders a native <i>form</i> named by <i>ariaLabel</i> or by its title, whose level is set by <i>headingLevel</i>. Every field gets the label, hint and errors of FormField, linked with <i>aria-describedby</i>, and
                <i>aria-required</i> and <i>aria-invalid</i> on its control. Sections, groups, radio groups and the items of a repeatable group are fieldsets with a legend.
            </p>
            <p>
                When a submit fails, an error summary with the <i>alert</i> role lists the errors as links to their fields, and the focus moves to the first invalid field. Steps are a Stepper whose current step is announced; moving to another step,
                adding or removing an item and resetting the form are announced by a polite live region. Every text is translated with the <i>formRenderer</i> key of the locale texts or replaced with the <i>labels</i> input, such as
                <i>provideExhaustive({{ '{' }} translation: {{ '{' }} formRenderer: {{ '{' }} submit: 'Envoyer' {{ '}' }} {{ '}' }} {{ '}' }})</i>; <i>errorsMessage</i> is a plural message,
                <i>{{ '{' }}count, plural, one {{ '{' }}# champ à corriger{{ '}' }} other {{ '{' }}# champs à corriger{{ '}' }}{{ '}' }}</i
                >.
            </p>
        </app-docsectiontext>
        <h3>Keyboard Support</h3>
        <p>The fields are the standard controls of the library in reading order, each with its own keyboard support.</p>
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
                        <td>Moves the focus to the next or the previous field or button.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>In a text field, submits the form, or validates the step and moves to the next one.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>On a link of the error summary, moves the focus to its field; on a button, adds or removes an item, moves between steps, resets or submits.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {}
