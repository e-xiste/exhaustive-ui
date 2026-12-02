import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'reactiveforms-doc',
    standalone: true,
    imports: [ReactiveFormsModule, FilterBuilderModule, ToastModule, MessageModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FilterBuilder can also be used with reactive forms, through the <i>formControlName</i> property. The <i>filterBuilder</i> error is added by the component itself, and the value written with <i>setValue</i> or <i>reset</i> rebuilds the
                tree.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <span id="alert-rf" class="font-medium">Alert conditions</span>
                    <p-filter-builder formControlName="conditions" [fields]="fields" ariaLabelledBy="alert-rf" [touched]="isTouched()" />
                    @if (isInvalid()) {
                        <p-message severity="error" size="small" variant="simple">Complete or remove the incomplete rules.</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Create alert</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class ReactiveFormsDoc {
    messageService = inject(MessageService);

    fields: FilterBuilderField[] = [
        { name: 'cpu', label: 'CPU %', type: 'number' },
        { name: 'host', label: 'Host', type: 'text' },
        { name: 'region', label: 'Region', type: 'select', options: ['eu-west', 'us-east', 'ap-south'] }
    ];

    exampleForm: FormGroup;

    formSubmitted: boolean = false;

    constructor(private fb: FormBuilder) {
        this.exampleForm = this.fb.group({
            conditions: [
                {
                    logic: 'and',
                    filters: [
                        { field: 'cpu', operator: 'gt', value: 90 },
                        { field: 'region', operator: null }
                    ]
                }
            ]
        });
    }

    onSubmit() {
        this.formSubmitted = true;
        if (this.exampleForm.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Alert created', life: 3000 });
            this.exampleForm.reset({ conditions: { logic: 'and', filters: [] } });
            this.formSubmitted = false;
        }
    }

    isTouched() {
        return !!this.exampleForm.get('conditions')?.touched || this.formSubmitted;
    }

    isInvalid() {
        return !!this.exampleForm.get('conditions')?.invalid && this.isTouched();
    }
}
