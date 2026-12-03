import { Component, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { FormRendererModule, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { FormsModule } from '@angular/forms';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'forms-doc',
    standalone: true,
    imports: [FormRendererModule, ButtonModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FormRenderer is built on Reactive Forms: each field is a FormControl, a group a FormGroup and a repeatable group a FormArray, so conditions can enable and disable controls and items can be added at runtime. Pass your own FormGroup
                with <i>form</i> to read its state, patch it or combine it with other controls; FormRenderer adds the controls of the schema to it. It is also available as the <i>formGroup</i> signal. <i>labelVariant</i> sets the label variant of
                every FormField, and <i>disabled</i> and <i>readonly</i> apply to the whole form.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-4 items-center">
                <span id="fr-variant" class="font-medium">Label variant</span>
                <p-select-button [options]="variants" [(ngModel)]="variant" ariaLabelledBy="fr-variant" />
                <p-button label="Fill" severity="secondary" (onClick)="fill()" />
                <p-button label="Toggle readonly" severity="secondary" (onClick)="readonly.set(!readonly())" />
            </div>
            <p-form-renderer
                [schema]="schema"
                [form]="form"
                [labelVariant]="variant"
                [readonly]="readonly()"
                [showReset]="true"
                [headingLevel]="3"
                ariaLabel="Profile"
                (onSubmit)="status.set('Saved')"
                (onInvalidSubmit)="status.set($event.errors.length + ' errors')"
            />
            <p class="m-0" aria-live="polite">Status: {{ form.status }}{{ status() ? ', ' + status() : '' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class FormsDoc {
    form = new FormGroup({});

    variants = ['top', 'over', 'on', 'in', 'ifta'];

    variant: any = 'on';

    readonly = signal(false);

    status = signal('');

    schema: FormSchema = {
        version: 1,
        columns: 2,
        fields: [
            { key: 'firstName', type: 'text', label: 'First name', required: true },
            { key: 'lastName', type: 'text', label: 'Last name', required: true },
            { key: 'role', type: 'select', label: 'Role', options: ['Designer', 'Developer', 'Manager'] },
            { key: 'start', type: 'date', label: 'Start date' }
        ],
        submitLabel: 'Save'
    };

    fill() {
        this.form.patchValue({ firstName: 'Ada', lastName: 'Lovelace', role: 'Developer' });
    }
}
