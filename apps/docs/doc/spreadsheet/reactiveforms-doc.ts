import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

/** Every hour of the timesheet is a number between 0 and 12. */
function validHours(control: AbstractControl<SpreadsheetData>): ValidationErrors | null {
    const hours = (control.value ?? []).flatMap((row) => row.slice(1, 6));
    return hours.every((value) => value === null || (typeof value === 'number' && value >= 0 && value <= 12)) ? null : { hours: true };
}

@Component({
    selector: 'reactiveforms-doc',
    standalone: true,
    imports: [ReactiveFormsModule, SpreadsheetModule, ToastModule, MessageModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Spreadsheet can also be used with reactive forms. In this case, the <i>formControlName</i> property is used to bind the component to a form control holding the data of the sheet.</p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label id="timesheet-label" class="font-medium">Timesheet</label>
                    <p-spreadsheet formControlName="timesheet" [columns]="columns" [rowCount]="4" [colCount]="7" [showToolbar]="false" ariaLabelledBy="timesheet-label" [invalid]="isInvalid('timesheet')" />
                    @if (isInvalid('timesheet')) {
                        <p-message severity="error" size="small" variant="simple">Hours must be between 0 and 12.</p-message>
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

    columns = [{ header: 'Person', width: 140 }, { header: 'Mon' }, { header: 'Tue' }, { header: 'Wed' }, { header: 'Thu' }, { header: 'Fri' }, { header: 'Week' }];

    exampleForm: FormGroup;

    formSubmitted = false;

    constructor(private fb: FormBuilder) {
        this.exampleForm = this.fb.group({
            timesheet: [
                [
                    ['Ana', 8, 8, 7.5, 8, 6, '=SUM(B1:F1)'],
                    ['Malik', 7, 9, 8, 14, 8, '=SUM(B2:F2)']
                ] as SpreadsheetData,
                validHours
            ]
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
        return !!control?.invalid && (control.touched || this.formSubmitted);
    }
}
