import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, minLength, required, submit } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [FormField, FormFieldModule, InputTextModule, ButtonModule, ToastModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>, FormField reads the state of the field bound by <i>[formField]</i>: its
                <i>required</i> state, its errors and the <i>message</i> of each validator, which comes before the default messages. The <i>minLength</i> and <i>maxLength</i> errors take the same messages as the <i>minlength</i> and
                <i>maxlength</i> of Reactive forms. <i>submit()</i> marks the fields as touched, which shows their errors.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card flex justify-center">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-5 w-full sm:w-80">
                <p-form-field label="Name">
                    <input pInputText [formField]="contactForm.name" autocomplete="name" class="w-full" />
                </p-form-field>
                <p-form-field label="Email">
                    <input pInputText type="email" [formField]="contactForm.email" autocomplete="email" class="w-full" />
                </p-form-field>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class SignalFormsDoc {
    messageService = inject(MessageService);

    model = signal({ name: '', email: '' });

    contactForm = form(this.model, (path) => {
        required(path.name, { message: 'Tell us your name.' });
        minLength(path.name, 2);
        required(path.email, { message: 'An email lets us answer you.' });
        email(path.email);
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.contactForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.contactForm().reset({ name: '', email: '' });
        });
    }
}
