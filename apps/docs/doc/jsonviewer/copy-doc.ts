import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonViewerCopyEvent, JsonViewerModule, JsonViewerNodeSelectEvent, JsonViewerPathFormat } from '@exhaustive-ui/core/jsonviewer';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'copy-doc',
    standalone: true,
    imports: [JsonViewerModule, FormsModule, SelectButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Each node has a <i>copy value</i> and a <i>copy path</i> button, shown on hover and focus, and the focused node is copied with <i>ctrl+c</i> and its path with <i>ctrl+shift+c</i> (<i>⌘</i> on a Mac). A value is copied as it is for a
                string and as indented JSON otherwise. A live region announces the copy, the button shows a check mark, and <i>onCopy</i> gives the copied text. <i>copyable</i> turns this off.
            </p>
            <p>
                <i>pathFormat</i> chooses between a JSONPath such as <i>$.users[2].email</i> (the default), a dot path such as <i>users.2.email</i>, used by lodash <i>get</i> and many form libraries, and a JSON Pointer such as <i>/users/2/email</i>.
                A click on a node, <i>enter</i> or <i>space</i> emits <i>onNodeSelect</i> with its key, its value and its path.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex items-center gap-3">
                <span id="path-format-label" class="font-medium">Path format</span>
                <p-select-button [options]="formats" [(ngModel)]="format" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="path-format-label" />
            </div>
            <p-json-viewer [value]="response" [pathFormat]="format" [expandDepth]="2" (onNodeSelect)="onSelect($event)" (onCopy)="onCopy($event)" />
            <dl class="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt class="font-medium">Selected path</dt>
                <dd class="m-0 font-mono break-all">{{ selected() }}</dd>
                <dt class="font-medium">Last copy</dt>
                <dd class="m-0 font-mono break-all">{{ copied() }}</dd>
            </dl>
        </div>
        <app-code></app-code>
    `
})
export class CopyDoc {
    format: JsonViewerPathFormat = 'jsonpath';

    selected = signal('none');

    copied = signal('none');

    formats = [
        { label: 'JSONPath', value: 'jsonpath' },
        { label: 'Dot', value: 'dot' },
        { label: 'Pointer', value: 'pointer' }
    ];

    response = {
        page: 1,
        users: [
            { id: 1, name: 'Ada', email: 'ada@example.com' },
            { id: 2, name: 'Grace', email: 'grace@example.com' },
            { id: 3, name: 'Alan', email: 'alan@example.com', 'last seen': '2026-11-29' }
        ]
    };

    onSelect(event: JsonViewerNodeSelectEvent) {
        this.selected.set(event.path || '(root)');
    }

    onCopy(event: JsonViewerCopyEvent) {
        this.copied.set(event.success ? `${event.kind}: ${event.text.length > 60 ? event.text.slice(0, 60) + '…' : event.text}` : 'failed');
    }
}
