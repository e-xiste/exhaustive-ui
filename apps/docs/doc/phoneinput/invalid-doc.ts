import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'invalid-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The invalid state is applied using the <i>invalid</i> property to indicate failed validation, here while the number is not valid.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-4">
            <p-phone-input #first [(ngModel)]="value1" [invalid]="!first.valid()" defaultCountry="FR" ariaLabel="Phone number" />
            <p-phone-input #second [(ngModel)]="value2" [invalid]="!second.valid()" variant="filled" defaultCountry="FR" ariaLabel="Phone number, filled" />
        </div>
        <app-code></app-code>
    `
})
export class InvalidDoc {
    value1: string | null = null;

    value2: string | null = null;
}
