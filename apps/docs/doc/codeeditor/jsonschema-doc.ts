import { Component, signal } from '@angular/core';
import { CodeEditorJsonSchema, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'jsonschema-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>jsonSchema</i>, the editor completes the names and the values of the properties, with their type and description, and shows what does not follow the schema as warnings. Here <i>timeoutMs</i> is too small and <i>mode</i> is not
                one of its values; press <i>Ctrl+Space</i> inside the quotes of the mode, or a quote on a new line, to see the choices.
            </p>
            <p>
                The keywords read are <i>type</i>, <i>required</i>, <i>enum</i>, <i>properties</i>, <i>items</i>, <i>additionalProperties</i>, <i>minimum</i>, <i>maximum</i>, <i>minLength</i>, <i>maxLength</i>, <i>pattern</i> and, in the completion
                list, <i>description</i>. The others are ignored, in particular <i>$ref</i>, <i>oneOf</i>, <i>anyOf</i>, <i>allOf</i>, <i>not</i>, <i>const</i>, <i>format</i>, <i>patternProperties</i>, <i>exclusiveMinimum</i>,
                <i>exclusiveMaximum</i>, <i>multipleOf</i>, <i>minItems</i>, <i>maxItems</i> and <i>uniqueItems</i>: for a schema that needs them, run a full validator in <i>validator</i>.
            </p>
            <p><i>pattern</i> is run as a JavaScript regular expression on what the user types, without a time limit: some expressions, such as <i>^(a+)+$</i>, can block the page. Use schemas that you wrote or trust, not ones sent by other users.</p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(value)]="code" [jsonSchema]="schema" ariaLabel="Payment settings" />
        </div>
        <app-code></app-code>
    `
})
export class JsonSchemaDoc {
    code = signal(`{
  "mode": "sandbox",
  "currency": "EUR",
  "retry": {
    "timeoutMs": 50
  }
}`);

    schema: CodeEditorJsonSchema = {
        type: 'object',
        required: ['mode', 'currency'],
        additionalProperties: false,
        properties: {
            mode: { type: 'string', enum: ['test', 'live'], description: 'Environment of the payments' },
            currency: { type: 'string', pattern: '^[A-Z]{3}$', description: 'ISO code, such as EUR' },
            methods: { type: 'array', items: { type: 'string', enum: ['card', 'transfer', 'wallet'] }, description: 'Accepted payment methods' },
            retry: {
                type: 'object',
                description: 'What happens when the bank does not answer',
                properties: {
                    attempts: { type: 'integer', minimum: 0, maximum: 5 },
                    timeoutMs: { type: 'integer', minimum: 100, maximum: 30000 }
                }
            }
        }
    };
}
