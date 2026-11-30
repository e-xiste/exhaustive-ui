import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonViewerFilterMode, JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'search-doc',
    standalone: true,
    imports: [JsonViewerModule, FormsModule, SelectButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>filter</i> adds a search input above the tree. The keys and the values that contain the text, ignoring case, are highlighted and their ancestors expand, the number of matches is shown and announced to screen readers, and the arrow
                buttons, <i>enter</i> and <i>shift+enter</i> move between the matches. <i>escape</i> clears the search and the <i>down arrow</i> moves the focus to the current match. When the search is cleared, the nodes go back to the state they had
                before.
            </p>
            <p>With <i>filterMode="filter"</i>, the nodes that neither match nor contain a match are hidden. <i>filterValue</i> is two-way bindable, so the search can also come from an input of your own, without the built-in one.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex items-center gap-3">
                <span id="filter-mode-label" class="font-medium">Mode</span>
                <p-select-button [options]="modes" [(ngModel)]="mode" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="filter-mode-label" />
            </div>
            <p-json-viewer [value]="team" filter [filterMode]="mode" [(filterValue)]="query" scrollHeight="22rem" />
            <p class="m-0 text-sm text-muted-color">Searching for: {{ query() || 'nothing yet' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class SearchDoc {
    mode: JsonViewerFilterMode = 'highlight';

    query = signal('london');

    modes = [
        { label: 'Highlight', value: 'highlight' },
        { label: 'Filter', value: 'filter' }
    ];

    team = {
        name: 'Platform',
        lead: { name: 'Margaret Hamilton', office: 'Boston' },
        members: [
            { name: 'Ada Lovelace', role: 'Engineer', office: 'London', skills: ['compilers', 'math'] },
            { name: 'Alan Turing', role: 'Researcher', office: 'Manchester', skills: ['cryptography', 'math'] },
            { name: 'Grace Hopper', role: 'Engineer', office: 'New York', skills: ['compilers', 'COBOL'] },
            { name: 'Tim Berners-Lee', role: 'Architect', office: 'London', skills: ['web', 'protocols'] }
        ],
        offices: { london: { seats: 40, open: true }, boston: { seats: 25, open: true }, manchester: { seats: 12, open: false } }
    };
}
