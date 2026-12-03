import { Component } from '@angular/core';
import { FormRendererModule, FormRendererValue, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'conditions-doc',
    standalone: true,
    imports: [FormRendererModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>visibleWhen</i>, <i>disabledWhen</i> and <i>requiredWhen</i> are declarative conditions in the format of FilterBuilder: groups joined by AND or OR, holding rules with a <i>field</i>, an <i>operator</i> and a <i>value</i>. They are
                plain JSON like the rest of the schema, and FormBuilder edits them with a FilterBuilder. A hidden field is removed from the value and from the validation, a disabled one keeps its value out of the validation. Inside a group or a
                repeatable group, a condition can test the fields of the same item by their key.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-form-renderer [schema]="schema" [(value)]="value" [headingLevel]="3" ariaLabel="Delivery" />
        </div>
        <app-code></app-code>
    `
})
export class ConditionsDoc {
    value: FormRendererValue = {};

    schema: FormSchema = {
        version: 1,
        fields: [
            { key: 'contact', type: 'radio', label: 'Contact me by', options: ['Email', 'Phone'], default: 'Email', props: { inline: true } },
            { key: 'email', type: 'email', label: 'Email', requiredWhen: { logic: 'and', filters: [{ field: 'contact', operator: 'equals', value: 'Email' }] } },
            { key: 'phone', type: 'phone', label: 'Phone', visibleWhen: { logic: 'and', filters: [{ field: 'contact', operator: 'equals', value: 'Phone' }] }, required: true },
            { key: 'business', type: 'checkbox', label: 'I order for a company' },
            { key: 'company', type: 'text', label: 'Company', required: true, visibleWhen: { logic: 'and', filters: [{ field: 'business', operator: 'equals', value: true }] } },
            { key: 'gift', type: 'toggle', label: 'Gift wrapping' },
            { key: 'note', type: 'textarea', label: 'Gift note', disabledWhen: { logic: 'and', filters: [{ field: 'gift', operator: 'equals', value: false }] } }
        ]
    };
}
