import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'toolbar-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>toolbar</i> lists the controls to keep among <i>language</i>, <i>format</i>, <i>find</i>, <i>wrap</i>, <i>ai</i> and <i>copy</i>, and <i>[showToolbar]="false"</i> removes the bar. The <i>toolbarStart</i> and
                <i>toolbarEnd</i> templates add your own content; they receive the code, and <i>locked</i>, true while it cannot be changed. The class <i>p-codeeditor-button</i> gives a button the look of the others.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor #editor [(value)]="code" language="sql" [toolbar]="['find', 'copy']" ariaLabel="Saved query" (onChange)="result.set('')">
                <ng-template #toolbarStart>
                    <span class="font-medium px-2">Active customers</span>
                </ng-template>
                <ng-template #toolbarEnd let-code let-locked="locked">
                    <button type="button" class="p-codeeditor-button p-codeeditor-button-primary" [disabled]="locked || !code.trim()" (click)="run(code)">Run</button>
                </ng-template>
            </p-code-editor>
            <p class="mt-3 mb-0" role="status">{{ result() }}</p>
        </div>
        <app-code></app-code>
    `
})
export class ToolbarDoc {
    code = signal('SELECT id, name\nFROM customers\nWHERE active = true;');

    result = signal('');

    run(code: string) {
        this.result.set(`The query of ${code.split('\n').length} lines returned 42 customers.`);
    }
}
