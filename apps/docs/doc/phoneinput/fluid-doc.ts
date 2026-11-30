import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'fluid-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The fluid prop makes the component take up the full width of its container when set to true; the number input takes the space left by the country Select.</p>
        </app-docsectiontext>
        <div class="card">
            <p-phone-input [(ngModel)]="value" fluid defaultCountry="IT" ariaLabel="Phone number" />
        </div>
        <app-code></app-code>
    `
})
export class FluidDoc {
    value: string | null = null;
}
