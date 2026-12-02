import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'templatedrivenforms-doc',
    standalone: true,
    imports: [FormsModule, FormFieldModule, InputTextModule, ButtonModule, ToastModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>With template-driven forms, FormField reads the <i>ngModel</i> of the control and its validation attributes: <i>required</i> adds the asterisk, <i>minlength</i>, <i>email</i> and <i>pattern</i> give their messages.</p>
        </app-docsectiontext>
        <p-toast />
        <div class="card flex justify-center">
            <form #signupForm="ngForm" (ngSubmit)="onSubmit(signupForm)" class="flex flex-col gap-5 w-full sm:w-80">
                <p-form-field label="Username">
                    <input pInputText name="username" [(ngModel)]="user.username" required minlength="3" autocomplete="username" class="w-full" />
                </p-form-field>
                <p-form-field label="Postal code" hint="Five digits.">
                    <input pInputText name="postalCode" [(ngModel)]="user.postalCode" required pattern="[0-9]{5}" inputmode="numeric" autocomplete="postal-code" class="w-full" />
                </p-form-field>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDrivenFormsDoc {
    messageService = inject(MessageService);

    user = { username: '', postalCode: '' };

    onSubmit(form: NgForm) {
        if (form.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            form.resetForm();
        }
    }
}
