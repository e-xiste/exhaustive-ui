import { Component, inject, signal } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [FormField, SpreadsheetModule, ToastModule, MessageModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Spreadsheet can also be used with <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>. The <i>[formField]</i> directive binds the component to
                a field holding the data of the sheet.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label id="inventory-label" class="font-medium">Inventory</label>
                    <p-spreadsheet [formField]="inventoryForm.items" [rowCount]="5" [colCount]="3" [showToolbar]="false" ariaLabelledBy="inventory-label" />
                    @let items = inventoryForm.items();
                    @if (items.invalid()) {
                        <p-message severity="error" size="small" variant="simple">{{ items.errors()[0].message }}</p-message>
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

    model = signal<{ items: SpreadsheetData }>({
        items: [
            ['Keyboards', 14],
            ['Monitors', 6],
            ['Docks', -2]
        ]
    });

    inventoryForm = form(this.model, (f) => {
        validate(f.items, ({ value }) => (value().some((row) => typeof row[1] === 'number' && row[1] < 0) ? { kind: 'negative', message: 'Stock can not be negative.' } : null));
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.inventoryForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
        });
    }
}
