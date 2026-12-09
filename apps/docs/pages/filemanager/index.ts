import { DatesDoc } from '@/doc/filemanager/dates-doc';
import { AccessibilityDoc } from '@/doc/filemanager/accessibility-doc';
import { BasicDoc } from '@/doc/filemanager/basic-doc';
import { DragDropDoc } from '@/doc/filemanager/dragdrop-doc';
import { ImportDoc } from '@/doc/filemanager/import-doc';
import { OperationsDoc } from '@/doc/filemanager/operations-doc';
import { ProviderDoc } from '@/doc/filemanager/provider-doc';
import { SelectionDoc } from '@/doc/filemanager/selection-doc';
import { TemplateDoc } from '@/doc/filemanager/template-doc';
import { ToolbarDoc } from '@/doc/filemanager/toolbar-doc';
import { UploadDoc } from '@/doc/filemanager/upload-doc';
import { ViewsDoc } from '@/doc/filemanager/views-doc';
import { PTComponent } from '@/doc/filemanager/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular FileManager Component - ExhaustiveUI"
        header="FileManager"
        description="FileManager is a file explorer bound to your own backend through a provider: a toolbar, a breadcrumb, a tree of the folders, the content in a details, list or grid view, a details pane and a status bar. It lists, creates, renames, deletes, moves, copies, uploads and downloads files with the mouse, drag and drop, a context menu and the keyboard, and hides what the provider does not implement."
        [docs]="docs"
        [apiDocs]="['FileManager']"
        [ptDocs]="ptComponent"
        themeDocs="filemanager"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class FileManagerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'provider', label: 'Provider and REST Backend', component: ProviderDoc },
        { id: 'views', label: 'Views', component: ViewsDoc },
        { id: 'selection', label: 'Selection', component: SelectionDoc },
        { id: 'operations', label: 'Operations and Events', component: OperationsDoc },
        { id: 'upload', label: 'Upload', component: UploadDoc },
        { id: 'dragdrop', label: 'Drag and Drop', component: DragDropDoc },
        { id: 'template', label: 'Templates', component: TemplateDoc },
        { id: 'toolbar', label: 'Customizing the Toolbar and Menu', component: ToolbarDoc },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
