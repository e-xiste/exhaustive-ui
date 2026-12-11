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
                The sheet follows the grid pattern of the ARIA Authoring Practices. The scrollable grid has the <i>grid</i> role, is named by <i>ariaLabel</i>, <i>ariaLabelledBy</i> or "Spreadsheet", described by a summary of its keyboard shortcuts,
                and keeps the focus while <i>aria-activedescendant</i> points to the active cell, so the focus survives the virtualization. <i>aria-rowcount</i> and <i>aria-colcount</i> give the full size of the sheet and every row and cell carries
                its <i>aria-rowindex</i> and <i>aria-colindex</i>; the column letters are column headers and the row numbers row headers, and <i>aria-selected</i> marks the selected cells and headers.
            </p>
            <p>
                The active cell is read with its reference, the caption of its column and its value as spoken text, such as "B2, Q1, 12,400.00 US dollars"; its formula, its error, its validation message and its read-only state are read as its
                description. Invalid cells have <i>aria-invalid</i>. The editor is a combobox named "Edit B2"; the function suggestions are a listbox followed with <i>aria-activedescendant</i>, and the signature hint describes the editor. A polite
                live region announces the selection of a range, the committed values, the copies, pastes, fills, undos and structural changes, throttled while the arrows are held down.
            </p>
            <p>
                The toolbar has the <i>toolbar</i> role and its <i>Freeze</i> button is a toggle button with <i>aria-pressed</i>. The selection, the active cell, the copied range and the references of a formula are never shown by color only:
                outlines, borders and dashes mark them, and they use system colors in forced colors mode. Every text, the function descriptions included, comes from the labels, or for the whole application from the <i>spreadsheet</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>; the counts are ICU plural messages.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>In a right-to-left page, the left and right arrows are swapped.</p>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    @for (row of keys; track row[0]) {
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

        <h3>Editor Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    @for (row of editorKeys; track row[0]) {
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
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        typescript: `provideExhaustive({
    translation: {
        spreadsheet: {
            ready: 'Prêt',
            sum: 'Somme',
            cellName: '{ref}, {header}, {value}',
            cellsPasted: '{count, plural, one {# cellule collée} other {# cellules collées}}'
        }
    }
});`
    };

    keys = [
        ['arrow keys', 'Move the active cell.'],
        ['shift + arrow keys', 'Extend the selection.'],
        ['ctrl + arrow keys', 'Move to the edge of the block of data, or to the edge of the sheet. With shift, extend the selection to it.'],
        ['home / end', 'Move to the first column, or to the last filled cell of the row. With shift, extend the selection.'],
        ['ctrl + home / ctrl + end', 'Move to A1, or to the last cell of the data.'],
        ['page up / page down', 'Move by one screen of rows; with alt, by one screen of columns.'],
        ['enter / shift + enter', 'Move down or up, inside the selection when it has several cells.'],
        ['tab / shift + tab', 'Move right or left inside the selection; at the edge of the sheet, leave the grid.'],
        ['F2', 'Edit the active cell, with the caret at the end.'],
        ['any character', 'Replace the active cell with the character and start editing.'],
        ['delete / backspace', 'Clear the selected cells.'],
        ['escape', 'Clear the marquee of the copied range.'],
        ['ctrl + c / ctrl + x / ctrl + v', 'Copy, cut and paste.'],
        ['ctrl + z', 'Undo.'],
        ['ctrl + y / ctrl + shift + z', 'Redo.'],
        ['ctrl + a / ctrl + shift + space', 'Select the whole sheet.'],
        ['shift + space', 'Select the row of the active cell.'],
        ['ctrl + space', 'Select the column of the active cell.'],
        ['ctrl + d', 'Fill down: copy the first row of the selection, or the cell above, into the rest.'],
        ['ctrl + r', 'Fill right: copy the first column of the selection, or the cell before, into the rest.'],
        ['shift + F10 / context menu', 'Open the context menu of the selection: cut, copy, paste, insert and delete rows and columns, clear, format, resize the columns.'],
        ['F6 / shift + F6', 'Move between the toolbar, the name box and the grid.']
    ];

    editorKeys = [
        ['enter / shift + enter', 'Commit and move down or up. Open parentheses are closed.'],
        ['tab / shift + tab', 'Commit and move right or left. When the function list is open, insert the highlighted function.'],
        ['escape', 'Close the function list, or cancel the edit.'],
        ['arrow keys', 'After typing in a cell, commit and move; after an operator of a formula, insert the reference of a cell, and with shift extend it to a range. After F2, move the caret.'],
        ['up / down arrow', 'When the function list is open, highlight the previous or next function.'],
        ['F2', 'Switch between moving in the sheet and moving the caret.'],
        ['F4', 'Cycle the reference at the caret through A1, $A$1, A$1 and $A1.']
    ];
}
