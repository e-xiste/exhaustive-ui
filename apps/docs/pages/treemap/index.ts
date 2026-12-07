import { AccessibilityDoc } from '@/doc/treemap/accessibility-doc';
import { BasicDoc } from '@/doc/treemap/basic-doc';
import { BudgetDoc } from '@/doc/treemap/budget-doc';
import { ColorValueDoc } from '@/doc/treemap/colorvalue-doc';
import { DiskUsageDoc } from '@/doc/treemap/diskusage-doc';
import { ImportDoc } from '@/doc/treemap/import-doc';
import { MarketDoc } from '@/doc/treemap/market-doc';
import { PTComponent } from '@/doc/treemap/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Treemap Component - ExhaustiveUI"
        header="Treemap"
        description="Treemap displays a hierarchy as nested rectangles whose areas are proportional to their values, with drill down and a breadcrumb, colors by group or by value, labels that fit, a tooltip and templates. It is a keyboard-navigable tree for assistive technologies, rendered on the server, with no dependency."
        [docs]="docs"
        [apiDocs]="['Treemap']"
        [ptDocs]="ptComponent"
        themeDocs="treemap"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class TreemapDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'diskusage', label: 'Disk Usage Explorer', component: DiskUsageDoc },
        { id: 'budget', label: 'Budget with Drill Down', component: BudgetDoc },
        { id: 'colorvalue', label: 'Color by Value', component: ColorValueDoc },
        { id: 'market', label: 'Market Map', component: MarketDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
