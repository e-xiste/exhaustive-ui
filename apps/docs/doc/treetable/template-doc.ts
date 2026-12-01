import { DeferredDemo } from '@/components/demo/deferreddemo';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { NodeService } from '@/service/nodeservice';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TreeNode } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { TreeTableModule } from '@exhaustive-ui/core/treetable';
import { pencil, refresh, search } from '@exhaustive-ui/icons/round';

interface Column {
    field: string;
    header: string;
}

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [CommonModule, TreeTableModule, ButtonModule, DeferredDemo, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Custom content at <i>caption</i>, <i>header</i>, <i>body</i> and <i>summary</i> sections are supported via templating.</p>
        </app-docsectiontext>
        <div class="card">
            <p-deferred-demo (load)="loadDemoData()">
                <p-tree-table [value]="files" [columns]="cols" [tableStyle]="{ 'min-width': '50rem' }">
                    <ng-template #caption><div class="text-xl font-bold">File Viewer</div> </ng-template>
                    <ng-template #header let-columns>
                        <tr>
                            @for (col of columns; let last = $last; track col) {
                                <th [class]="{ 'w-40': last }">
                                    @if (last) {
                                        <span class="sr-only">Actions</span>
                                    } @else {
                                        {{ col.header }}
                                    }
                                </th>
                            }
                        </tr>
                    </ng-template>
                    <ng-template #body let-rowNode let-rowData="rowData" let-columns="columns">
                        <tr [ttRow]="rowNode">
                            @for (col of columns; let first = $first; let last = $last; track col) {
                                <td>
                                    @if (first) {
                                        <div class="flex items-center gap-2">
                                            <p-tree-table-toggler [rowNode]="rowNode" />
                                            <span>{{ rowData[col.field] }}</span>
                                        </div>
                                    } @else if (last) {
                                        <div class="flex flex-wrap gap-2">
                                            <p-button [icon]="search" rounded="true" severity="secondary" ariaLabel="View" />
                                            <p-button [icon]="pencil" rounded="true" severity="secondary" ariaLabel="Edit" />
                                        </div>
                                    } @else {
                                        <span>{{ rowData[col.field] }}</span>
                                    }
                                </td>
                            }
                        </tr>
                    </ng-template>
                    <ng-template #summary>
                        <div style="text-align:left">
                            <p-button [icon]="refresh" label="Reload" severity="warn" />
                        </div>
                    </ng-template>
                </p-tree-table>
            </p-deferred-demo>
        </div>
        <app-code></app-code>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TemplateDoc {
    search = search;
    pencil = pencil;
    refresh = refresh;

    files!: TreeNode[];

    cols!: Column[];

    constructor(private nodeService: NodeService) {}

    loadDemoData() {
        this.nodeService.getFilesystem().then((files) => (this.files = files));
        this.cols = [
            { field: 'name', header: 'Name' },
            { field: 'size', header: 'Size' },
            { field: 'type', header: 'Type' },
            { field: '', header: '' }
        ];
    }
}
