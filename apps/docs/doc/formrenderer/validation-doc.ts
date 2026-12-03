import { Component } from '@angular/core';
import { Code } from '@/domain/code';
import { FormRendererModule, FormRendererValidatorFn, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'validation-doc',
    standalone: true,
    imports: [FormRendererModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>required</i>, <i>minimum</i>, <i>maximum</i>, <i>minLength</i>, <i>maxLength</i>, <i>pattern</i>, <i>minItems</i> and <i>maxItems</i> become validators, and the <i>email</i> type checks the address. <i>equals</i> names another
                field whose value this one must repeat, such as a password confirmation. Custom validators are referenced by name in <i>validators</i>, with optional <i>params</i> and <i>message</i>, and registered with the <i>validators</i> input or
                once for the application with <i>provideFormRendererValidators</i>. A validator returns <i>null</i> when the value is valid, or a message.
            </p>
            <p>
                The messages come from the locale texts of FormField, so a translation applies to every form; <i>messages</i> replaces them for one field, with <i>{{ '{' }}param{{ '}' }}</i> placeholders.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-form-renderer [schema]="schema" [validators]="validators" [headingLevel]="3" ariaLabel="Create an account" />
        </div>
        <app-code></app-code>
        <app-code [code]="providerCode" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class ValidationDoc {
    schema: FormSchema = {
        version: 1,
        columns: 2,
        fields: [
            { key: 'username', type: 'text', label: 'Username', required: true, minLength: 3, pattern: '^[a-z0-9]+$', messages: { pattern: 'Use lowercase letters and digits only.' } },
            { key: 'email', type: 'email', label: 'Email', required: true },
            { key: 'password', type: 'password', label: 'Password', required: true, minLength: 8, props: { feedback: false } },
            { key: 'confirm', type: 'password', label: 'Confirm password', required: true, equals: 'password', props: { feedback: false } },
            { key: 'age', type: 'number', label: 'Age', minimum: 18, maximum: 120 },
            { key: 'seats', type: 'number', label: 'Seats', hint: 'An even number.', validators: [{ name: 'even', message: 'Seats come in pairs.' }] },
            { key: 'interests', type: 'multiselect', label: 'Interests', options: ['Design', 'Code', 'Music'], minItems: 1, colSpan: 2 }
        ],
        submitLabel: 'Create account'
    };

    validators: Record<string, FormRendererValidatorFn> = {
        even: (value) => (value == null || value % 2 === 0 ? null : 'Enter an even number.')
    };

    providerCode: Code = {
        typescript: `import { provideFormRendererValidators } from '@exhaustive-ui/core/formrenderer';

bootstrapApplication(App, {
    providers: [
        provideFormRendererValidators({
            even: (value) => (value == null || value % 2 === 0 ? null : 'Enter an even number.'),
            after: (value, params, { formValue }) => (!value || !formValue[params.field] || value > formValue[params.field] ? null : 'Pick a later date.')
        })
    ]
});`
    };
}
