import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'templatedrivenforms-doc',
    standalone: true,
    imports: [FormsModule, SpreadsheetModule, ToastModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Spreadsheet works with template-driven forms through <i>ngModel</i>. Each change emits a new matrix; the rows that did not change are the same arrays as before.</p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form #exampleForm="ngForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label id="quote-label" class="font-medium">Quote</label>
                    <p-spreadsheet name="quote" [(ngModel)]="quote" [rowCount]="5" [colCount]="4" [showToolbar]="false" [showStatusBar]="false" ariaLabelledBy="quote-label" />
                </div>
                <p class="m-0 text-sm text-surface-600 dark:text-surface-300">Rows in the model: {{ quote.length }}</p>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDrivenFormsDoc {
    messageService = inject(MessageService);

    quote: SpreadsheetData = [
        ['Design', 3, 650, '=B1*C1'],
        ['Development', 8, 700, '=B2*C2'],
        ['Total', null, null, '=SUM(D1:D2)']
    ];

    onSubmit() {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
    }
}
