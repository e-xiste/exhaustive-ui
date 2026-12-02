import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'showerrors-doc',
    standalone: true,
    imports: [ReactiveFormsModule, FormFieldModule, InputTextModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>showErrors</i> sets when the errors of the control appear: <i>touched</i>, the default, once the user leaves the field; <i>dirty</i>, as soon as the value changes; <i>submitted</i>, only after a submit; <i>always</i>, at once. All
                of them show the errors after a submit. <i>showAllErrors</i> lists every error instead of the first one.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <form [formGroup]="modesForm" class="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full md:w-[40rem]">
                <p-form-field label="Touched">
                    <input pInputText formControlName="touched" class="w-full" />
                </p-form-field>
                <p-form-field label="Dirty" showErrors="dirty">
                    <input pInputText formControlName="dirty" class="w-full" />
                </p-form-field>
                <p-form-field label="Submitted" showErrors="submitted">
                    <input pInputText formControlName="submitted" class="w-full" />
                </p-form-field>
                <p-form-field label="Always, all errors" showErrors="always" [showAllErrors]="true">
                    <input pInputText formControlName="always" class="w-full" />
                </p-form-field>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class ShowErrorsDoc {
    modesForm = new FormGroup({
        touched: new FormControl('', [Validators.required, Validators.minLength(4)]),
        dirty: new FormControl('', [Validators.required, Validators.minLength(4)]),
        submitted: new FormControl('', [Validators.required, Validators.minLength(4)]),
        always: new FormControl('ab', [Validators.minLength(4), Validators.pattern(/^\d+$/)])
    });
}
