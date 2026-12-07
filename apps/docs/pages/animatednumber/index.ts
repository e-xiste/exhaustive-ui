import { AccessibilityDoc } from '@/doc/animatednumber/accessibility-doc';
import { AnimationDoc } from '@/doc/animatednumber/animation-doc';
import { BasicDoc } from '@/doc/animatednumber/basic-doc';
import { CounterDoc } from '@/doc/animatednumber/counter-doc';
import { FormatDoc } from '@/doc/animatednumber/format-doc';
import { ImportDoc } from '@/doc/animatednumber/import-doc';
import { KpiDoc } from '@/doc/animatednumber/kpi-doc';
import { StockDoc } from '@/doc/animatednumber/stock-doc';
import { PTComponent } from '@/doc/animatednumber/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular AnimatedNumber Component - ExhaustiveUI"
        header="AnimatedNumber"
        description="AnimatedNumber displays a number formatted with Intl.NumberFormat and animates its changes: each digit rolls to its new value, or the value counts up. Currencies, percents, compact numbers and any locale, for KPI cards, prices and live counters, with a screen reader text that always holds the final value."
        [docs]="docs"
        [apiDocs]="['AnimatedNumber']"
        [ptDocs]="ptComponent"
        themeDocs="animatednumber"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class AnimatedNumberDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'format', label: 'Currency and Compact', component: FormatDoc },
        { id: 'animation', label: 'Animation', component: AnimationDoc },
        { id: 'kpi', label: 'KPI Cards', component: KpiDoc },
        { id: 'counter', label: 'Live Counter', component: CounterDoc },
        { id: 'stock', label: 'Stock Prices', component: StockDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
