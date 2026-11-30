import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [FormField, PhoneInputModule, ButtonModule, ToastModule, MessageModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                PhoneInput can also be used with <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>. The <i>[formField]</i> directive binds the component to a
                string field, and the number check of the component shows up in the errors of the field with the <i>phoneNumber</i> kind. The field also sets the <i>invalid</i> and <i>touched</i> states of the component, so it is styled as invalid
                once the field is touched or the form is submitted. To check a phone number in a schema, outside the component, use <i>phoneInputValidate(value).valid</i> in a <i>validate</i> rule.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card flex justify-center">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4 w-full md:w-[30rem]">
                <div class="flex flex-col gap-2">
                    <label for="phone-sf" class="font-medium">Phone</label>
                    <p-phone-input [formField]="contactForm.phone" defaultCountry="GB" inputId="phone-sf" ariaDescribedBy="phone-sf-error" fluid />
                    @let phone = contactForm.phone();
                    @if (phone.invalid() && phone.touched()) {
                        <p-message id="phone-sf-error" severity="error" size="small" variant="simple">{{ phone.errors()[0]?.kind === 'required' ? 'Phone is required.' : 'The phone number is not valid.' }}</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class SignalFormsDoc {
    messageService = inject(MessageService);

    model = signal<{ phone: string }>({ phone: '' });

    contactForm = form(this.model, (f) => {
        required(f.phone);
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.contactForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.contactForm().reset({ phone: '' });
        });
    }
}
