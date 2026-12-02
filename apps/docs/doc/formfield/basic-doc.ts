import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormsModule, FormFieldModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FormField wraps a control and gives it a <i>label</i> and a <i>hint</i>. There is no id to write: the control gets one, the label points to it and the hint describes it, so screen readers read "Email, edit text, We never share it."
                Clicking the label focuses the control.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-form-field label="Email" hint="We never share it." class="w-full sm:w-80">
                <input pInputText type="email" autocomplete="email" [(ngModel)]="email" class="w-full" />
            </p-form-field>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    email = '';
}
