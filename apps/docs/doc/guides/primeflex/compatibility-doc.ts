import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'compatibility-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                If you are staying on PrimeFlex for now, ExhaustiveUI pairs with PrimeFlex 4, the same combination that works with PrimeNG v18 and newer, since the styling architecture is unchanged: its color and surface classes read the
                <i>--p-*</i> design tokens of the theme. PrimeFlex 3 reads the variables of the older PrimeNG themes, which no longer exist, so its color and surface classes lose their values here.
            </p>
            <p>Neither version is tested against ExhaustiveUI releases, so treat this as "should work", not as a supported configuration. The migration below is the path we actually maintain.</p>
        </app-docsectiontext>
    `
})
export class CompatibilityDoc {}
