import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'disabled-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>When <i>disabled</i> is present, the country and the number cannot be changed nor focused. With <i>readonly</i>, they can be focused and read, but not changed.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-4">
            <p-phone-input [(ngModel)]="value" disabled ariaLabel="Disabled phone number" />
            <p-phone-input [(ngModel)]="value" readonly ariaLabel="Read-only phone number" />
        </div>
        <app-code></app-code>
    `
})
export class DisabledDoc {
    value: string | null = '+12015550123';
}
