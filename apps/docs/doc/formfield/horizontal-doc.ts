import { Component } from '@angular/core';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { SelectModule } from '@exhaustive-ui/core/select';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'horizontal-doc',
    standalone: true,
    imports: [FormFieldModule, InputTextModule, SelectModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>layout="horizontal"</i>, the label is beside the control, aligned with its text, and the hint and the errors stay under the control. <i>labelWidth</i> sets the width of the label column. When there is not enough room, the
                label goes back above the control.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <div class="flex flex-col gap-5 w-full md:w-[34rem]">
                <p-form-field label="Street" layout="horizontal">
                    <input pInputText autocomplete="street-address" class="w-full" />
                </p-form-field>
                <p-form-field label="City" layout="horizontal" hint="Where the parcel is delivered.">
                    <input pInputText autocomplete="address-level2" class="w-full" />
                </p-form-field>
                <p-form-field label="Country" layout="horizontal">
                    <p-select [options]="countries" placeholder="Select a country" class="w-full" />
                </p-form-field>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class HorizontalDoc {
    countries = ['Canada', 'France', 'Germany', 'Japan', 'United States'];
}
