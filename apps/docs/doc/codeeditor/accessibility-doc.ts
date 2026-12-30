import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                The code is a multiline <i>textbox</i>, named by its FormField, <i>ariaLabel</i> or <i>ariaLabelledBy</i>, with <i>aria-required</i>, <i>aria-invalid</i> and <i>aria-readonly</i> when they apply. Its description says how to leave it
                with the keyboard, also when the status bar is hidden.
            </p>
            <p>
                The toolbar has the <i>toolbar</i> role and is a single stop of the Tab key. <b>Find</b> and <b>Ask AI</b> have <i>aria-expanded</i>, <b>Wrap lines</b> has <i>aria-pressed</i>. The problems are a list of buttons that name their
                severity in words, not by color alone. The completion list is a <i>listbox</i> followed with <i>aria-activedescendant</i>. A polite live region announces the number of problems once the typing stops, the problem reached with F8, the
                number of matches, and that the code was formatted or copied, or a proposal is ready, applied or discarded. The lines of a proposal are <i>del</i> and <i>ins</i> elements with a minus or a plus sign in the margin.
            </p>
            <p>
                The caret does not blink when the user asks for reduced motion, and the marks remain visible in forced colors mode. Every text comes from the labels, or for the whole application from the <i>codeEditor</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Leaving the Editor</h3>
        <p>
            Tab indents the code, as developers expect. To move on, press <i>Escape</i>, then <i>Tab</i> or <i>Shift+Tab</i>, without hurry: the editor waits for the next key. <i>Ctrl+M</i> (<i>Shift+Option+M</i> on a Mac) makes Tab move the focus
            until it is pressed again. With <i>tabBehavior="focus"</i>, and in a read-only editor, Tab always moves the focus.
        </p>

        @for (table of tables; track table.title) {
            <h3>{{ table.title }}</h3>
            <div class="doc-tablewrapper" tabindex="0">
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>Key</th>
                            <th>Function</th>
                        </tr>
                    </thead>
                    <tbody>
                        @for (row of table.keys; track row[0]) {
                            <tr>
                                <td>
                                    <i>{{ row[0] }}</i>
                                </td>
                                <td>{{ row[1] }}</td>
                            </tr>
                        }
                    </tbody>
                </table>
            </div>
        }
        <p>
            On a Mac, use Command in place of Ctrl and Option in place of Alt, except for these keys: <i>Shift+Option+M</i> switches the Tab key, <i>Ctrl+Space</i> or <i>Option+I</i> opens the completion list, <i>Shift+Command+Z</i> redoes,
            <i>Command+Option+[</i> and <i>Command+Option+]</i> fold and unfold the block, and <i>Ctrl+Option+[</i> and <i>Ctrl+Option+]</i> everything.
        </p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<label id="settings">Settings</label>
<p-code-editor ariaLabelledBy="settings" />

<p-code-editor ariaLabel="Settings" />

<p-form-field label="Settings">
    <p-code-editor />
</p-form-field>`
    };

    tables = [
        {
            title: 'Code Keyboard Support',
            keys: [
                ['tab / shift + tab', 'Indent or dedent the selected lines; accept the selected entry when the completion list is open.'],
                ['escape, then tab / shift + tab', 'Leave the editor, forwards or backwards.'],
                ['escape during an AI request or review', 'Stop the request, or discard the proposal.'],
                ['ctrl + m', 'Make Tab move the focus, or indent again.'],
                ['alt + F10', 'Move the focus to the toolbar.'],
                ['ctrl + space', 'Open the completion list.'],
                ['up / down arrow, enter, escape in the list', 'Choose an entry, accept it, or close the list.'],
                ['F8 / shift + F8', 'Go to the next or the previous problem.'],
                ['ctrl + f', 'Open the search bar with the selected text.'],
                ['F3 / shift + F3', 'Go to the next or the previous match.'],
                ['shift + alt + f', 'Format the code.'],
                ['ctrl + z / ctrl + y', 'Undo or redo.'],
                ['ctrl + /', 'Comment or uncomment the lines.'],
                ['alt + up / down arrow', 'Move the lines up or down.'],
                ['ctrl + shift + [ / ctrl + shift + ]', 'Fold or unfold the block.'],
                ['ctrl + alt + [ / ctrl + alt + ]', 'Fold or unfold everything.']
            ]
        },
        {
            title: 'Toolbar Keyboard Support',
            keys: [
                ['tab', 'Move to the last used control of the toolbar, then to the next part of the component.'],
                ['left / right arrow', 'Move between the controls, swapped in a right-to-left page.'],
                ['home / end', 'Move to the first or the last control.'],
                ['enter / space', 'Activate the control.'],
                ['escape', 'Return to the code.']
            ]
        },
        {
            title: 'Search Bar Keyboard Support',
            keys: [
                ['enter / shift + enter', 'Go to the next or the previous match.'],
                ['enter in the replacement', 'Replace the match and go to the next one.'],
                ['escape', 'Close the bar and return to the code, on the match.']
            ]
        },
        {
            title: 'AI Bar Keyboard Support',
            keys: [
                ['enter', 'Send the request; on Apply or Discard, decide about the proposal.'],
                ['escape', 'Stop the request, discard the proposal, or close the bar and return to the code.']
            ]
        }
    ];
}
