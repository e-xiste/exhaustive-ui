import { AccessibilityDoc } from '@/doc/progresscircle/accessibility-doc';
import { BasicDoc } from '@/doc/progresscircle/basic-doc';
import { ColorsDoc } from '@/doc/progresscircle/colors-doc';
import { DynamicDoc } from '@/doc/progresscircle/dynamic-doc';
import { ImportDoc } from '@/doc/progresscircle/import-doc';
import { IndeterminateDoc } from '@/doc/progresscircle/indeterminate-doc';
import { SegmentsDoc } from '@/doc/progresscircle/segments-doc';
import { SizesDoc } from '@/doc/progresscircle/sizes-doc';
import { ValueDoc } from '@/doc/progresscircle/value-doc';
import { PTComponent } from '@/doc/progresscircle/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular ProgressCircle Component - ExhaustiveUI"
        header="ProgressCircle"
        description="ProgressCircle shows the progress of a task as a ring that fills up, with the value, an icon or a count in its center, segments for steps, severities, sizes and an indeterminate mode. It is a pure SVG with no dependency."
        [docs]="docs"
        [apiDocs]="['ProgressCircle']"
        [ptDocs]="ptComponent"
        themeDocs="progresscircle"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class ProgressCircleDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'value', label: 'Value and Template', component: ValueDoc },
        { id: 'sizes', label: 'Sizes', component: SizesDoc },
        { id: 'colors', label: 'Colors', component: ColorsDoc },
        { id: 'segments', label: 'Segments', component: SegmentsDoc },
        { id: 'indeterminate', label: 'Indeterminate', component: IndeterminateDoc },
        { id: 'dynamic', label: 'Upload', component: DynamicDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
