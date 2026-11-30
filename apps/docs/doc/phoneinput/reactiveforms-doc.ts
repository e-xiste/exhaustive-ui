import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'reactiveforms-doc',
    standalone: true,
    imports: [ReactiveFormsModule, PhoneInputModule, ToastModule, MessageModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                PhoneInput can also be used with reactive forms, through the <i>formControlName</i> property. The <i>phoneNumber</i> error is added by the component itself; for a control that is not bound to a PhoneInput, such as a value imported
                from a file, use the <i>phoneNumberValidator()</i> function.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card flex justify-center">
            <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4 w-full md:w-[30rem]">
                <div class="flex flex-col gap-2">
                    <label for="phone-rf" class="font-medium">Phone</label>
                    <p-phone-input formControlName="phone" defaultCountry="US" [preferredCountries]="['US', 'CA']" inputId="phone-rf" ariaDescribedBy="phone-rf-error" fluid [invalid]="isInvalid('phone')" />
                    @if (isInvalid('phone')) {
                        <p-message id="phone-rf-error" severity="error" size="small" variant="simple">{{ exampleForm.get('phone')?.hasError('required') ? 'Phone is required.' : 'The phone number is not valid.' }}</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class ReactiveFormsDoc {
    messageService = inject(MessageService);

    exampleForm: FormGroup;

    formSubmitted: boolean = false;

    constructor(private fb: FormBuilder) {
        this.exampleForm = this.fb.group({
            phone: [null, Validators.required]
        });
    }

    onSubmit() {
        this.formSubmitted = true;
        if (this.exampleForm.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.exampleForm.reset();
            this.formSubmitted = false;
        }
    }

    isInvalid(controlName: string) {
        const control = this.exampleForm.get(controlName);
        return control?.invalid && (control.touched || this.formSubmitted);
    }
}
