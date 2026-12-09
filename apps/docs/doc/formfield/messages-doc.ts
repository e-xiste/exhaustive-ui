import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { FormFieldModule, provideFormFieldMessages } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'messages-doc',
    standalone: true,
    imports: [ReactiveFormsModule, FormFieldModule, InputTextModule, ButtonModule, AppCode, AppDocSectionText],
    providers: [
        provideFormFieldMessages({
            required: '{label} is required.',
            minlength: '{label} needs at least {requiredLength} characters, {actualLength} so far.'
        })
    ],
    template: `
        <app-docsectiontext>
            <p>
                A message is found by the key of the error, in this order: the <i>errorMessages</i> of the field, the message given by the validator (the <i>message</i> of a Signal Forms validator, or a text returned as the value of a custom
                validator error), the messages provided with <i>provideFormFieldMessages</i>, the <i>formErrors</i> of the translation, then English defaults. A message is a text with placeholders for the parameters of the error and
                <i>&#123;label&#125;</i>, or a function; give a factory to <i>provideFormFieldMessages</i> to read a translation service.
            </p>
            <p>
                Texts are ICU messages formatted for the locale: the English defaults of <i>minlength</i> and <i>maxlength</i> are plurals such as
                <i>&#123;requiredLength, plural, one &#123;Enter at least # character.&#125; other &#123;Enter at least # characters.&#125;&#125;</i>, and a plain <i>&#123;requiredLength&#125;</i> placeholder still works.
            </p>
            <p>
                For markup, an <i>ng-template</i> with <i>pFormFieldError</i> and a key renders that error, with its parameters as context. The <i>error</i> input shows an error of your own, such as an answer of the server, whatever the state of the
                control.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <form [formGroup]="accountForm" (ngSubmit)="checkAvailability()" class="flex flex-col gap-5 w-full sm:w-96">
                <p-form-field label="Handle" [error]="serverError()" [errorMessages]="{ pattern: 'Use lowercase letters, digits and dashes.' }">
                    <input pInputText formControlName="handle" autocomplete="off" class="w-full" />
                </p-form-field>
                <p-form-field label="Display name">
                    <input pInputText formControlName="displayName" autocomplete="nickname" class="w-full" />
                    <ng-template pFormFieldError="maxlength" let-params>
                        Keep it under <strong>{{ params.requiredLength }}</strong> characters.
                    </ng-template>
                </p-form-field>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Check availability</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class MessagesDoc {
    serverError = signal<string | undefined>(undefined);

    accountForm = new FormGroup({
        handle: new FormControl('', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-z0-9-]+$/)]),
        displayName: new FormControl('Ada', Validators.maxLength(20))
    });

    constructor() {
        this.accountForm.controls.handle.valueChanges.subscribe(() => this.serverError.set(undefined));
    }

    checkAvailability() {
        if (this.accountForm.valid) {
            this.serverError.set(`"${this.accountForm.controls.handle.value}" is already taken.`);
        }
    }
}
