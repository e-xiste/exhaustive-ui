import { Component } from '@angular/core';
import { ImageEditorModule } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'toolbar-doc',
    standalone: true,
    imports: [ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>toolbar</i> lists the items of the toolbar in order: the tools <i>crop</i>, <i>transform</i>, <i>resize</i>, <i>adjust</i>, <i>filters</i> and <i>annotate</i>, the actions <i>open</i>, <i>undo</i>, <i>redo</i>, <i>reset</i>,
                <i>zoomOut</i>, <i>zoomIn</i>, <i>fit</i>, <i>actualSize</i>, <i>download</i> and <i>save</i>, and <i>separator</i>. Any other name is a custom item rendered by the <i>toolbaritem</i> template, which receives the name and the editor
                to call its methods. Custom buttons join the arrow key navigation of the toolbar. An empty array hides the toolbar, to drive the editor with your own controls.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-editor src="/demo/galleria/galleria6.jpg" alt="A mountain" [toolbar]="['crop', 'transform', 'separator', 'mono', 'warm', 'separator', 'undo', 'redo', 'separator', 'download']">
                <ng-template #toolbaritem let-item let-editor="editor">
                    <button type="button" class="px-3 h-9 rounded-border text-sm hover:bg-emphasis" (click)="editor.applyFilter(item)">{{ item === 'mono' ? 'Mono' : 'Warm' }}</button>
                </ng-template>
            </p-image-editor>
        </div>
        <app-code></app-code>
    `
})
export class ToolbarDoc {}
