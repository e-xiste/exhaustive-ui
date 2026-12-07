import { AccessibilityDoc } from '@/doc/heatmap/accessibility-doc';
import { BasicDoc } from '@/doc/heatmap/basic-doc';
import { CellClickDoc } from '@/doc/heatmap/cellclick-doc';
import { ColorsDoc } from '@/doc/heatmap/colors-doc';
import { CorrelationDoc } from '@/doc/heatmap/correlation-doc';
import { ImportDoc } from '@/doc/heatmap/import-doc';
import { TemplateDoc } from '@/doc/heatmap/template-doc';
import { PTComponent } from '@/doc/heatmap/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Heatmap Component - ExhaustiveUI"
        header="Heatmap"
        description="Heatmap shows a value per cell of a matrix of x and y categories with a sequential or diverging color scale, a legend, values and tooltips. It is drawn in SVG with no dependency, fills the available width and is a keyboard navigable grid for screen readers."
        [docs]="docs"
        [apiDocs]="['Heatmap']"
        [ptDocs]="ptComponent"
        themeDocs="heatmap"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class HeatmapDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'correlation', label: 'Diverging Scale', component: CorrelationDoc },
        { id: 'colors', label: 'Colors and Steps', component: ColorsDoc },
        { id: 'cellclick', label: 'Data and Cell Click', component: CellClickDoc },
        { id: 'template', label: 'Tooltip Template', component: TemplateDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
