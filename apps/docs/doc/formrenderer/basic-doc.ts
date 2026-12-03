import { Component, signal } from '@angular/core';
import { FormRendererModule, FormRendererValue, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormRendererModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FormRenderer builds a form from a <i>schema</i>, a plain JSON object you can store, version and send from a server. Every field is a control of the library inside a FormField, with its label, hint and errors. The value is bound with
                <i>[(value)]</i>, and <i>onSubmit</i> only fires when the form is valid: otherwise every field is marked as touched, an error summary lists the problems and the focus moves to the first invalid field.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-form-renderer [schema]="schema" [(value)]="value" [headingLevel]="3" (onSubmit)="submitted.set($event.value)" />
            @if (submitted()) {
                <pre class="text-sm font-mono m-0 p-3 rounded-border bg-surface-100 dark:bg-surface-800 overflow-auto">{{ json(submitted()) }}</pre>
            }
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    schema: FormSchema = {
        version: 1,
        title: 'Contact us',
        columns: 2,
        fields: [
            { key: 'firstName', type: 'text', label: 'First name', required: true },
            { key: 'lastName', type: 'text', label: 'Last name', required: true },
            { key: 'email', type: 'email', label: 'Email', required: true, hint: 'We reply within a day.', colSpan: 2 },
            { key: 'topic', type: 'select', label: 'Topic', options: ['Sales', 'Support', 'Billing'], required: true },
            { key: 'urgent', type: 'toggle', label: 'Urgent' },
            { key: 'message', type: 'textarea', label: 'Message', minLength: 10, colSpan: 2 }
        ],
        submitLabel: 'Send'
    };

    value: FormRendererValue = { topic: 'Support' };

    submitted = signal<FormRendererValue | null>(null);

    json(value: unknown) {
        return JSON.stringify(value, null, 2);
    }
}
