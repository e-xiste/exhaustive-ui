import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CodeEditorModule, codeEditorJsonDiagnostics } from '@exhaustive-ui/core/codeeditor';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

/** A validator of the form with the same checks as the editor. */
function json(control: AbstractControl<string>): ValidationErrors | null {
    return codeEditorJsonDiagnostics(control.value).length ? { json: true } : null;
}

@Component({
    selector: 'form-doc',
    standalone: true,
    imports: [ReactiveFormsModule, CodeEditorModule, FormFieldModule, ButtonModule, ToastModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                CodeEditor is a form control: it works with <i>ngModel</i>, reactive forms and Signal Forms, and in a <i>FormField</i>, which gives it its label, hint and error message. The problems shown in the editor do not make the control invalid
                by themselves, so that the form keeps the last word: <i>codeEditorJsonDiagnostics</i> runs the same JSON checks in a validator, with the same schema if you give one.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form [formGroup]="form" (ngSubmit)="save()" class="flex flex-col gap-4">
                <p-form-field label="Default filters" hint="A JSON object, applied when the page opens." [errorMessages]="{ required: 'The filters are required.', json: 'Fix the errors of the JSON first.' }" class="w-full">
                    <p-code-editor formControlName="filters" [toolbar]="['format', 'copy']" />
                </p-form-field>
                <button pButton type="submit" severity="secondary" class="self-start"><span pButtonLabel>Save</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class FormDoc {
    private messageService = inject(MessageService);

    form = new FormGroup({
        filters: new FormControl('{\n  "status": "open",\n  "assignee": null\n}', { nonNullable: true, validators: [Validators.required, json] })
    });

    save() {
        this.form.markAllAsTouched();
        if (this.form.valid) {
            this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'The filters are saved', life: 3000 });
        }
    }
}
