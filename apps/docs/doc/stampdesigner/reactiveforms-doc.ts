import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MessageModule } from '@exhaustive-ui/core/message';
import { StampConfig, StampDesignerModule, stampTexts } from '@exhaustive-ui/core/stampdesigner';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

/** A stamp needs a name: a top text or a first centre line. */
function stampNamed(control: AbstractControl<StampConfig | null>): ValidationErrors | null {
    return control.value && stampTexts(control.value).length ? null : { unnamed: true };
}

@Component({
    selector: 'reactiveforms-doc',
    standalone: true,
    imports: [ReactiveFormsModule, StampDesignerModule, ToastModule, MessageModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                StampDesigner can also be used with reactive forms, through <i>formControlName</i>. The value is a <i>StampConfig</i>: a validator can check it, here with <i>stampTexts()</i>, which lists the texts of a stamp. Disabling the control
                disables every field.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                <span id="received-stamp-label" class="font-medium">Stamp for the received mail</span>
                <p-stamp-designer formControlName="stamp" ariaLabelledBy="received-stamp-label" [showTemplates]="false" [showExport]="false" size="small" [invalid]="isInvalid('stamp')" />
                @if (isInvalid('stamp')) {
                    <p-message severity="error" size="small" variant="simple">Give the stamp a text.</p-message>
                }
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
            stamp: [{ shape: 'oval', topText: '', bottomText: 'ACME SAS', date: '2026-12-02', dateLabel: 'Received {date}', color: 'blue' } as StampConfig, stampNamed]
        });
    }

    onSubmit() {
        this.formSubmitted = true;
        if (this.exampleForm.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.formSubmitted = false;
        }
    }

    isInvalid(controlName: string) {
        const control = this.exampleForm.get(controlName);
        return control?.invalid && (control.touched || this.formSubmitted);
    }
}
