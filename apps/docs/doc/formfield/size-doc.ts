import { Component } from '@angular/core';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'size-doc',
    standalone: true,
    imports: [FormFieldModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p><i>size</i> scales the label, the hint and the errors; give the same size to the control. A disabled control, read from the control or forced with the <i>disabled</i> input, dims the label and the hint and hides the errors.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-5">
            <p-form-field label="Small" hint="A compact field." size="small" class="w-full sm:w-80">
                <input pInputText pSize="small" class="w-full" />
            </p-form-field>
            <p-form-field label="Large" hint="A roomy field." size="large" class="w-full sm:w-80">
                <input pInputText pSize="large" class="w-full" />
            </p-form-field>
            <p-form-field label="Disabled" hint="Not editable for now." class="w-full sm:w-80">
                <input pInputText disabled value="Locked" class="w-full" />
            </p-form-field>
        </div>
        <app-code></app-code>
    `
})
export class SizeDoc {}
