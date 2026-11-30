import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'sizes-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>PhoneInput provides <i>small</i> and <i>large</i> sizes as alternatives to the base, applied to the country Select and to the number input.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-phone-input [(ngModel)]="value1" size="small" defaultCountry="GB" ariaLabel="Small" placeholder="Small" />
            <p-phone-input [(ngModel)]="value2" defaultCountry="GB" ariaLabel="Normal" placeholder="Normal" />
            <p-phone-input [(ngModel)]="value3" size="large" defaultCountry="GB" ariaLabel="Large" placeholder="Large" />
        </div>
        <app-code></app-code>
    `
})
export class SizesDoc {
    value1: string | null = null;

    value2: string | null = null;

    value3: string | null = null;
}
