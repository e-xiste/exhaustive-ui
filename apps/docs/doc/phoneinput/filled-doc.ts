import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'filled-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Specify the <i>variant</i> property as <i>filled</i> to display the component with a higher visual emphasis than the default <i>outlined</i> style.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-phone-input [(ngModel)]="value" variant="filled" defaultCountry="ES" ariaLabel="Phone number" />
        </div>
        <app-code></app-code>
    `
})
export class FilledDoc {
    value: string | null = null;
}
