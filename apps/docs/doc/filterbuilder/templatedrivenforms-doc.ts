import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'templatedrivenforms-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, ToastModule, MessageModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The component adds a <i>filterBuilder</i> error, with the number of incomplete rules, while a rule is incomplete. Bind <i>touched</i> to show every incomplete rule once the form is submitted, and name the filter with
                <i>ariaLabelledBy</i>.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form #exampleForm="ngForm" (ngSubmit)="onSubmit(exampleForm)" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <span id="segment-td" class="font-medium">Segment</span>
                    <p-filter-builder #model="ngModel" [(ngModel)]="segment" name="segment" [fields]="fields" ariaLabelledBy="segment-td" [touched]="model.touched || exampleForm.submitted" />
                    @if (model.invalid && (model.touched || exampleForm.submitted)) {
                        <p-message severity="error" size="small" variant="simple">Complete or remove the incomplete rules.</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Save segment</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDrivenFormsDoc {
    messageService = inject(MessageService);

    fields: FilterBuilderField[] = [
        { name: 'email', label: 'Email', type: 'text' },
        { name: 'orders', label: 'Orders', type: 'number' },
        { name: 'newsletter', label: 'Newsletter', type: 'boolean' }
    ];

    segment: FilterBuilderExpression = { logic: 'and', filters: [{ field: 'orders', operator: 'gt', value: null }] };

    onSubmit(form: any) {
        if (form.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Segment saved', life: 3000 });
            form.resetForm({ segment: { logic: 'and', filters: [] } });
        }
    }
}
