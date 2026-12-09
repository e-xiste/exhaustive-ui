import { AppDoc } from '@/components/doc/app.doc';
import { BehaviorDoc } from '@/doc/guides/rtl/behavior-doc';
import { ConfigurationDoc } from '@/doc/guides/rtl/configuration-doc';
import { ContributingDoc } from '@/doc/guides/rtl/contributing-doc';
import { CustomComponentsDoc } from '@/doc/guides/rtl/customcomponents-doc';
import { PhysicalSidesDoc } from '@/doc/guides/rtl/physicalsides-doc';
import { Component } from '@angular/core';

@Component({
    selector: 'rtl-demo',
    standalone: true,
    imports: [AppDoc],
    template: `<app-doc docTitle="RTL Support - ExhaustiveUI" header="RTL Support" description="Right-to-left direction support of ExhaustiveUI." [docs]="docs" docType="page"></app-doc>`
})
export class RTLDemoComponent {
    docs = [
        { id: 'configuration', label: 'Configuration', component: ConfigurationDoc },
        { id: 'behavior', label: 'Behavior', component: BehaviorDoc },
        { id: 'physical-sides', label: 'Physical Sides', component: PhysicalSidesDoc },
        { id: 'custom-components', label: 'Custom Components', component: CustomComponentsDoc },
        { id: 'contributing', label: 'For Contributors', component: ContributingDoc }
    ];
}
