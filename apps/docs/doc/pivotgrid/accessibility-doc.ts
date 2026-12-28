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
                The table follows the treegrid pattern of the ARIA Authoring Practices. The scrollable area has the <i>treegrid</i> role, is named by <i>ariaLabel</i>, <i>ariaLabelledBy</i> or "Pivot table", described by a summary of its keyboard
                shortcuts, and keeps the focus while <i>aria-activedescendant</i> points to the focused cell, so the focus survives the virtualization of the rows and the columns. <i>aria-rowcount</i> and <i>aria-colcount</i> give the size of the
                whole table, and every row and cell carries its <i>aria-rowindex</i> and <i>aria-colindex</i>. The group rows have <i>aria-level</i>, <i>aria-posinset</i>, <i>aria-setsize</i> and <i>aria-expanded</i>; the column headers that span
                several columns or rows have <i>aria-colspan</i> and <i>aria-rowspan</i>, the sorted one <i>aria-sort</i>, and the row headers the <i>rowheader</i> role.
            </p>
            <p>
                The accessible name of a value cell gives its row path, its column, its value field and its text, such as "Europe, France, Q1, Revenue (Sum): $96,400", so a cell read alone is still understood; the selected cells have
                <i>aria-selected</i>. A polite live region announces the changes: the fields added, moved or removed, the sort, the groups expanded and collapsed, the filters, the copies and the exports.
            </p>
            <p>
                Every action of the mouse has a keyboard equivalent. In the field panel, the buttons of a field add it to a zone, move it to the other axis, filter it or remove it, its grip opens a menu with all the moves, and Alt with the up and
                down arrows moves it within its zone. The filter is a dialog with a list of checkboxes and a search, and the toolbar buttons that switch a mode are toggle buttons with <i>aria-pressed</i>. The heat map does not carry information that
                the text does not: the values are always written. Every text comes from the labels, or for the whole application from the <i>pivotGrid</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>; the
                counts are ICU plural messages.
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

        <h3>Field Panel Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    @for (row of panelKeys; track row[0]) {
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
        pivotGrid: {
            grandTotal: 'Total général',
            showAs: 'Afficher',
            records: '{count, plural, one {# enregistrement} other {# enregistrements}}'
        }
    }
});`
    };

    keys = [
        ['tab', 'Move the focus to the table, on the cell focused last or on the first row in view.'],
        ['arrow keys', 'Move between the cells, the row headers and the column headers.'],
        ['right arrow on a row header', 'Expand a collapsed group, or move to its first child.'],
        ['left arrow on a row header', 'Collapse an expanded group, or move to its parent.'],
        ['right arrow / left arrow on a column group', 'Expand or collapse the column group.'],
        ['home / end', 'Move to the row header or to the last cell of the row.'],
        ['ctrl + home / ctrl + end', 'Move to the corner header or to the last cell of the table.'],
        ['page down / page up', 'Move by one screen of rows.'],
        ['enter on a value cell', 'Show the records of the cell.'],
        ['enter on a column header', 'Sort the rows by the column: descending, ascending, then off.'],
        ['enter / space on a row header', 'Expand or collapse the group.'],
        ['space', 'Select the cell.'],
        ['shift + arrow keys', 'Extend the selection.'],
        ['ctrl + c', 'Copy the selected cells as tab separated values.'],
        ['escape', 'Clear the selection.'],
        ['shift + F10 / context menu', 'Open the menu of the focused cell: show the records, copy, sort, expand or collapse a level, Show as, move the field to the other axis.']
    ];

    panelKeys = [
        ['tab', 'Move between the fields and their buttons.'],
        ['enter / space on a grip', 'Open the menu of the field: move up, move down, move to another zone, group a date, remove.'],
        ['alt + up arrow / alt + down arrow on a grip', 'Move the field up or down in its zone.'],
        ['escape while dragging', 'Cancel the drag.']
    ];
}
