import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MessageModule } from '@exhaustive-ui/core/message';
import { StampConfig, StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'templatedrivenforms-doc',
    standalone: true,
    imports: [FormsModule, StampDesignerModule, ToastModule, MessageModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The value is <i>null</i> until the user designs a stamp, so <i>required</i> means "a stamp was designed", as on the other fields. Resetting the form brings the designer back to its defaults.</p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form #exampleForm="ngForm" (ngSubmit)="onSubmit(exampleForm)" class="flex flex-col gap-4">
                <span id="company-stamp-label" class="font-medium">Stamp of the company</span>
                <p-stamp-designer #model="ngModel" [(ngModel)]="stamp" name="stamp" ariaLabelledBy="company-stamp-label" [showExport]="false" [invalid]="model.invalid && exampleForm.submitted" required />
                @if (model.invalid && exampleForm.submitted) {
                    <p-message severity="error" size="small" variant="simple">Design the stamp of the company.</p-message>
                }
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDrivenFormsDoc {
    messageService = inject(MessageService);

    stamp: StampConfig | null = null;

    onSubmit(form: any) {
        if (form.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form Submitted', life: 3000 });
            form.resetForm();
        }
    }
}
