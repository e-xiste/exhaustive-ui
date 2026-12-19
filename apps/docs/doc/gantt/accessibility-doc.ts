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
                The task list follows the treegrid pattern of the ARIA Authoring Practices. The scrollable area has the <i>treegrid</i> role, is named by <i>ariaLabel</i>, <i>ariaLabelledBy</i> or "Gantt chart", described by a summary of its keyboard
                shortcuts, and keeps the focus while <i>aria-activedescendant</i> points to the selected row, so the focus survives the virtualization. <i>aria-rowcount</i> gives the number of visible tasks and every row carries its
                <i>aria-rowindex</i>, <i>aria-level</i>, <i>aria-posinset</i>, <i>aria-setsize</i> and <i>aria-selected</i>; summary tasks have <i>aria-expanded</i>.
            </p>
            <p>
                The timeline repeats what the list says, so it is hidden from assistive technologies. Instead, the selected row is described by its type, its dates, its duration, its progress, its predecessors and successors, and, when the critical
                path is shown, its slack or "On the critical path". A polite live region announces every change, such as "Wireframes moved to Dec 14 – Dec 21, 2 successors rescheduled", the refused dependencies with the tasks of the cycle, and the
                undos and redos, throttled while a key is held down.
            </p>
            <p>
                Every action of the mouse has a keyboard equivalent: Alt with the arrows moves a task or changes its duration, Alt with Page Up or Page Down changes its progress, and the Link to item of the context menu opens a dialog that creates a
                dependency. The splitter is a focusable separator with <i>aria-valuenow</i>, and the critical path button is a toggle button with <i>aria-pressed</i>. The critical tasks are not marked by color only: the status bar and the description
                say it. Every text comes from the labels, or for the whole application from the <i>gantt</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>; the counts are ICU plural messages.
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

        <h3>Splitter Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    @for (row of splitterKeys; track row[0]) {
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
        gantt: {
            today: "Aujourd'hui",
            criticalPath: 'Chemin critique',
            taskMoved: '{name} déplacée au {dates}',
            rescheduled: '{count, plural, one {# successeur replanifié} other {# successeurs replanifiés}}'
        }
    }
});`
    };

    keys = [
        ['down arrow / up arrow', 'Select the next or the previous task.'],
        ['home / end', 'Select the first or the last task.'],
        ['ctrl + home / ctrl + end', 'Select the first or the last task.'],
        ['page down / page up', 'Move the selection by one screen of rows.'],
        ['right arrow', 'Expand a collapsed summary task, or select its first child.'],
        ['left arrow', 'Collapse an expanded summary task, or select the parent task.'],
        ['enter / F2', 'Rename the selected task; enter commits and escape cancels.'],
        ['alt + left arrow / alt + right arrow', 'Move the selected task one working day earlier or later, pushing its successors.'],
        ['alt + shift + left arrow / alt + shift + right arrow', 'Shorten or lengthen the selected task by one working day.'],
        ['alt + page up / alt + page down', 'Add or remove 10% of progress.'],
        ['ctrl + z', 'Undo.'],
        ['ctrl + y / ctrl + shift + z', 'Redo.'],
        ['shift + F10 / context menu', 'Open the menu of the selected task: link to another task, remove a dependency, rename, expand or collapse, show in the timeline.'],
        ['delete / backspace', 'Remove the selected dependency arrow.'],
        ['escape', 'Clear the selected dependency arrow, or cancel a drag.']
    ];

    splitterKeys = [
        ['left arrow / right arrow', 'Narrow or widen the task list by 16 pixels.'],
        ['home / end', 'Make the task list as narrow or as wide as possible.']
    ];
}
