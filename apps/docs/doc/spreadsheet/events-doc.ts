import { Component, signal } from '@angular/core';
import { SpreadsheetCellChangeEvent, SpreadsheetCellEditStartEvent, SpreadsheetData, SpreadsheetModule, SpreadsheetSelectionChangeEvent } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'events-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>cellChange</i> is emitted once per changed cell, by typing, pasting, filling, clearing, undoing or from code, with the old and the new raw value. <i>selectionChange</i> gives the range and the active cell, and <i>cellClick</i> the
                clicked cell. <i>cellEditStart</i> and <i>cellEditEnd</i> can be cancelled with <i>preventDefault()</i>: here the cells of row 1 can not be edited.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-spreadsheet [data]="data" [rowCount]="6" [colCount]="4" ariaLabel="Events" (cellChange)="onChange($event)" (selectionChange)="onSelection($event)" (cellEditStart)="onEditStart($event)" />
            <ul class="m-0 p-0 list-none text-sm text-surface-600 dark:text-surface-300 flex flex-col gap-1" aria-label="Event log">
                @for (entry of log(); track $index) {
                    <li>{{ entry }}</li>
                }
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class EventsDoc {
    data: SpreadsheetData = [
        ['Locked', 'Locked', 'Locked'],
        [1, 2, '=A2+B2']
    ];

    log = signal<string[]>([]);

    onChange(event: SpreadsheetCellChangeEvent) {
        this.add(`cellChange ${event.ref}: ${event.oldValue ?? 'empty'} → ${event.newValue ?? 'empty'}`);
    }

    onSelection(event: SpreadsheetSelectionChangeEvent) {
        this.add(`selectionChange ${event.ref}`);
    }

    onEditStart(event: SpreadsheetCellEditStartEvent) {
        if (event.row === 0) {
            event.preventDefault();
            this.add(`cellEditStart ${event.ref} prevented`);
        }
    }

    private add(entry: string) {
        this.log.update((log) => [entry, ...log].slice(0, 5));
    }
}
