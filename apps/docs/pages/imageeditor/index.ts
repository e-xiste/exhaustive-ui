import { AccessibilityDoc } from '@/doc/imageeditor/accessibility-doc';
import { AdjustmentsDoc } from '@/doc/imageeditor/adjustments-doc';
import { AnnotationsDoc } from '@/doc/imageeditor/annotations-doc';
import { BasicDoc } from '@/doc/imageeditor/basic-doc';
import { CropDoc } from '@/doc/imageeditor/crop-doc';
import { ExportDoc } from '@/doc/imageeditor/export-doc';
import { ImportDoc } from '@/doc/imageeditor/import-doc';
import { LimitationsDoc } from '@/doc/imageeditor/limitations-doc';
import { LoadingDoc } from '@/doc/imageeditor/loading-doc';
import { ToolbarDoc } from '@/doc/imageeditor/toolbar-doc';
import { TransformDoc } from '@/doc/imageeditor/transform-doc';
import { PTComponent } from '@/doc/imageeditor/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Image Editor Component - ExhaustiveUI"
        header="ImageEditor"
        description="ImageEditor edits an image in the browser: crop, rotate, flip, resize, color adjustments, filters and annotations, with undo and redo, zoom and pan, keyboard and touch support, and the result as a Blob. Free, without any dependency."
        [docs]="docs"
        [apiDocs]="['ImageEditor']"
        [ptDocs]="ptComponent"
        themeDocs="imageeditor"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class ImageEditorDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'loading', label: 'Loading Images', component: LoadingDoc },
        { id: 'crop', label: 'Crop', component: CropDoc },
        { id: 'transform', label: 'Transform', component: TransformDoc },
        { id: 'adjustments', label: 'Adjustments and Filters', component: AdjustmentsDoc },
        { id: 'annotations', label: 'Annotations', component: AnnotationsDoc },
        { id: 'toolbar', label: 'Toolbar Customization', component: ToolbarDoc },
        { id: 'export', label: 'Export and Upload', component: ExportDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc },
        { id: 'limitations', label: 'Known Limitations', component: LimitationsDoc }
    ];
}
