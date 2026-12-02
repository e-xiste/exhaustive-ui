import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'reactiveforms-doc',
    standalone: true,
    imports: [ReactiveFormsModule, FormFieldModule, InputTextModule, ButtonModule, ToastModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With reactive forms, FormField reads the control bound by <i>formControlName</i> or <i>[formControl]</i>: the <i>required</i> validator adds the asterisk, and the first error is shown once the control is touched or the form is
                submitted, with a message for its key and its parameters, such as "Enter at least 3 characters." The control gets <i>aria-invalid</i> and is described by the error, which a polite live region announces.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card flex justify-center">
            <form [formGroup]="profileForm" (ngSubmit)="onSubmit(formDirective)" #formDirective="ngForm" class="flex flex-col gap-5 w-full sm:w-80">
                <p-form-field label="Name">
                    <input pInputText formControlName="name" autocomplete="name" class="w-full" />
                </p-form-field>
                <p-form-field label="Email" hint="For the receipt only.">
                    <input pInputText type="email" formControlName="email" autocomplete="email" class="w-full" />
                </p-form-field>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class ReactiveFormsDoc {
    messageService = inject(MessageService);

    profileForm = new FormGroup({
        name: new FormControl('', [Validators.required, Validators.minLength(3)]),
        email: new FormControl('', [Validators.required, Validators.email])
    });

    onSubmit(formDirective: FormGroupDirective) {
        if (this.profileForm.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            formDirective.resetForm();
        }
    }
}
