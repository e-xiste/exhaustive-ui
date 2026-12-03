import { Component, signal } from '@angular/core';
import { FormBuilderModule } from '@exhaustive-ui/core/formbuilder';
import { FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FormBuilder edits the schema of a FormRenderer, bound with <i>[(schema)]</i>. Add a field from the palette with a click, or drag it to a place on the canvas; the canvas shows each field as FormRenderer draws it. Select a field to edit
                its label, key, hint, validation, options and conditions in the properties panel, and drag it or use the move buttons to reorder it. The toolbar has undo and redo, a live preview of the whole form and a JSON view to copy, download or
                import the schema. On narrow screens, the palette, the canvas and the properties become tabs.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-form-builder [(schema)]="schema" />
            <details>
                <summary class="cursor-pointer">Schema</summary>
                <pre class="text-sm font-mono m-0 mt-2 p-3 rounded-border bg-surface-100 dark:bg-surface-800 overflow-auto">{{ json(schema()) }}</pre>
            </details>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    schema = signal<FormSchema>({
        version: 1,
        title: 'Event registration',
        columns: 2,
        fields: [
            { key: 'name', type: 'text', label: 'Name', required: true },
            { key: 'email', type: 'email', label: 'Email', required: true },
            { key: 'ticket', type: 'radio', label: 'Ticket', options: ['Standard', 'VIP'], default: 'Standard', colSpan: 2 },
            { key: 'dinner', type: 'checkbox', label: 'I join the dinner' }
        ]
    });

    json(value: unknown) {
        return JSON.stringify(value, null, 2);
    }
}
