import { AccessibilityDoc } from '@/doc/sparkline/accessibility-doc';
import { BasicDoc } from '@/doc/sparkline/basic-doc';
import { ColorsDoc } from '@/doc/sparkline/colors-doc';
import { ImportDoc } from '@/doc/sparkline/import-doc';
import { KpiDoc } from '@/doc/sparkline/kpi-doc';
import { MarkersDoc } from '@/doc/sparkline/markers-doc';
import { TableDoc } from '@/doc/sparkline/table-doc';
import { TooltipDoc } from '@/doc/sparkline/tooltip-doc';
import { TypesDoc } from '@/doc/sparkline/types-doc';
import { PTComponent } from '@/doc/sparkline/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Sparkline Component - ExhaustiveUI"
        header="Sparkline"
        description="Sparkline is a word-sized chart in pure SVG for table cells, cards and KPIs: a line, an area, bars with negative values, wins and losses or a bullet chart, with markers, a reference line, a tooltip, keyboard navigation and a text summary for screen readers. It is rendered on the server and has no dependency."
        [docs]="docs"
        [apiDocs]="['Sparkline']"
        [ptDocs]="ptComponent"
        themeDocs="sparkline"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class SparklineDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'types', label: 'Types', component: TypesDoc },
        { id: 'table', label: 'In a Table', component: TableDoc },
        { id: 'kpi', label: 'KPI Card', component: KpiDoc },
        { id: 'markers', label: 'Markers and Reference Line', component: MarkersDoc },
        { id: 'colors', label: 'Colors', component: ColorsDoc },
        { id: 'tooltip', label: 'Tooltip and Keyboard', component: TooltipDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
