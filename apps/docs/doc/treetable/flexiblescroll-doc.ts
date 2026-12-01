import { DeferredDemo } from '@/components/demo/deferreddemo';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { NodeService } from '@/service/nodeservice';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { TreeNode } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DialogModule } from '@exhaustive-ui/core/dialog';
import { TreeTableModule } from '@exhaustive-ui/core/treetable';
import { check, externalLink } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'flexiblescroll-doc',
    standalone: true,
    imports: [TreeTableModule, ButtonModule, DialogModule, AppCode, AppDocSectionText, DeferredDemo],
    template: ` <app-docsectiontext>
            <p>
                Flex scroll feature makes the scrollable viewport section dynamic instead of a fixed value so that it can grow or shrink relative to the parent size of the table. Click the button below to display a maximizable Dialog where data
                viewport adjusts itself according to the size changes.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-deferred-demo (load)="loadDemoData()">
                <p-button label="Show" [icon]="externalLink" (onClick)="dialogVisible = true" />
                <p-dialog [(visible)]="dialogVisible" header="Flex Scroll" [style]="{ width: '75vw' }" maximizable modal [contentStyle]="{ height: '300px' }">
                    <ng-template #content>
                        <p-tree-table [value]="files" [scrollable]="true" scrollHeight="flex" [tableStyle]="{ 'min-width': '50rem' }">
                            <ng-template #header>
                                <tr>
                                    <th>Name</th>
                                    <th>Size</th>
                                    <th>Type</th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-rowNode let-rowData="rowData">
                                <tr [ttRow]="rowNode">
                                    <td>
                                        <div class="flex items-center gap-2">
                                            <p-tree-table-toggler [rowNode]="rowNode" />
                                            <span>{{ rowData.name }}</span>
                                        </div>
                                    </td>
                                    <td>{{ rowData.size }}</td>
                                    <td>{{ rowData.type }}</td>
                                </tr>
                            </ng-template>
                        </p-tree-table>
                    </ng-template>
                    <ng-template #footer>
                        <p-button label="Ok" [icon]="check" (onClick)="dialogVisible = false" />
                    </ng-template>
                </p-dialog>
            </p-deferred-demo>
        </div>
        <app-code></app-code>`,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScrollFlexibleDoc {
    externalLink = externalLink;
    check = check;

    files!: TreeNode[];

    dialogVisible: boolean = false;

    constructor(
        private nodeService: NodeService,
        private cd: ChangeDetectorRef
    ) {}

    loadDemoData() {
        this.nodeService.getFilesystem().then((files) => {
            this.files = files;
            this.cd.markForCheck();
        });
    }
}
