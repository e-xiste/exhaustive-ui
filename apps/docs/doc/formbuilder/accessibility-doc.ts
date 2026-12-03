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
                FormBuilder is a <i>region</i> named by <i>ariaLabel</i>. The palette, the canvas and the properties are titled sections, and every action of drag and drop has a button: the palette items add a field after the selection, and each
                field has buttons to move it up or down, duplicate it and remove it, named after the field, such as <i>Move Email, Email down</i>. A field of the canvas is a toggle button with <i>aria-pressed</i> when it is selected, and its preview
                is <i>inert</i>, so it is neither focused nor read twice.
            </p>
            <p>
                Adding, moving, removing a field, undo and redo are announced by a polite live region, such as <i>Email, Email moved to position 2</i>, and the focus follows the field or goes to the next one after a removal. The key of a field is
                checked as you type, with an error linked to its input when another field uses it.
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
                        <td>On a palette item, adds the field; on a field of the canvas, selects it.</td>
                    </tr>
                    <tr>
                        <td><i>alt</i> + <i>up arrow</i> / <i>alt</i> + <i>down arrow</i></td>
                        <td>On a field of the canvas, moves it up or down.</td>
                    </tr>
                    <tr>
                        <td><i>delete</i></td>
                        <td>On a field of the canvas, removes it.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>z</i></td>
                        <td>Undoes the last change, outside of a text input.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>shift</i> + <i>z</i> / <i>ctrl</i> + <i>y</i></td>
                        <td>Redoes the last undone change, outside of a text input.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {}
