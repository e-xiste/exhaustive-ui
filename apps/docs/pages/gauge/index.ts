import { AccessibilityDoc } from '@/doc/gauge/accessibility-doc';
import { ArcDoc } from '@/doc/gauge/arc-doc';
import { BasicDoc } from '@/doc/gauge/basic-doc';
import { DashboardDoc } from '@/doc/gauge/dashboard-doc';
import { ImportDoc } from '@/doc/gauge/import-doc';
import { LinearDoc } from '@/doc/gauge/linear-doc';
import { LiveDoc } from '@/doc/gauge/live-doc';
import { RadialDoc } from '@/doc/gauge/radial-doc';
import { RangesDoc } from '@/doc/gauge/ranges-doc';
import { ScaleDoc } from '@/doc/gauge/scale-doc';
import { TemplateDoc } from '@/doc/gauge/template-doc';
import { PTComponent } from '@/doc/gauge/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Gauge Component - ExhaustiveUI"
        header="Gauge"
        description="Gauge displays a value on a scale as an arc, a dial with a needle or a linear bar, with colored ranges, ticks and labels, a center template and smooth transitions. It is a read-only meter drawn in SVG, rendered on the server, with no dependency."
        [docs]="docs"
        [apiDocs]="['Gauge']"
        [ptDocs]="ptComponent"
        themeDocs="gauge"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class GaugeDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'arc', label: 'Arc', component: ArcDoc },
        { id: 'radial', label: 'Radial', component: RadialDoc },
        { id: 'linear', label: 'Linear', component: LinearDoc },
        { id: 'ranges', label: 'Ranges', component: RangesDoc },
        { id: 'scale', label: 'Scale and Labels', component: ScaleDoc },
        { id: 'template', label: 'Center Template', component: TemplateDoc },
        { id: 'live', label: 'Live Value', component: LiveDoc },
        { id: 'dashboard', label: 'Dashboard', component: DashboardDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
