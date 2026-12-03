import { Component } from '@angular/core';
import { FormRendererModule, FormRendererValue, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'schema-doc',
    standalone: true,
    imports: [FormRendererModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A schema has a <i>version</i>, always <i>1</i> for now, an optional <i>title</i> and <i>description</i>, and its fields in one of three layouts: <i>fields</i>, <i>sections</i> or <i>steps</i>. A field has a unique <i>key</i>, the name
                of its value, and a <i>type</i>. Where it costs nothing the names follow JSON Schema: <i>default</i>, <i>minimum</i>, <i>maximum</i>, <i>minLength</i>, <i>maxLength</i>, <i>pattern</i>, <i>minItems</i>, <i>maxItems</i> and
                <i>readOnly</i>.
            </p>
        </app-docsectiontext>
        <div class="doc-tablewrapper mb-6" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Type</th>
                        <th>Control</th>
                        <th>Value</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>text</i>, <i>email</i>, <i>password</i></td>
                        <td>InputText, Password</td>
                        <td>string</td>
                    </tr>
                    <tr>
                        <td><i>number</i></td>
                        <td>InputNumber</td>
                        <td>number</td>
                    </tr>
                    <tr>
                        <td><i>textarea</i></td>
                        <td>Textarea</td>
                        <td>string</td>
                    </tr>
                    <tr>
                        <td><i>select</i>, <i>multiselect</i></td>
                        <td>Select, MultiSelect</td>
                        <td>value, array of values</td>
                    </tr>
                    <tr>
                        <td><i>radio</i></td>
                        <td>RadioButton group</td>
                        <td>value</td>
                    </tr>
                    <tr>
                        <td><i>checkbox</i>, <i>toggle</i></td>
                        <td>Checkbox, ToggleSwitch</td>
                        <td>boolean</td>
                    </tr>
                    <tr>
                        <td><i>date</i>, <i>daterange</i>, <i>time</i></td>
                        <td>DatePicker, with presets for ranges</td>
                        <td>Date, [Date, Date], Date</td>
                    </tr>
                    <tr>
                        <td><i>color</i>, <i>rating</i>, <i>slider</i></td>
                        <td>ColorPicker, Rating, Slider</td>
                        <td>string, number, number</td>
                    </tr>
                    <tr>
                        <td><i>otp</i>, <i>phone</i>, <i>file</i></td>
                        <td>InputOtp, PhoneInput, FileInput</td>
                        <td>string, string, File or File[]</td>
                    </tr>
                    <tr>
                        <td><i>group</i></td>
                        <td>A fieldset of sub-fields</td>
                        <td>object</td>
                    </tr>
                    <tr>
                        <td><i>array</i></td>
                        <td>A repeatable group of sub-fields</td>
                        <td>array of objects</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <app-docsectiontext>
            <p>
                The <i>options</i> of a choice are strings, numbers or <i>{{ '{' }} label, value, disabled {{ '}' }}</i> objects, or an <i>{{ '{' }} loader {{ '}' }}</i> source for options that come from an async loader. Settings specific to a
                control, such as <i>rows</i>, <i>stars</i>, <i>showTime</i>, <i>presets</i>, <i>mode</i> and <i>currency</i>, go in <i>props</i>. An unknown type falls back to a text input, so a schema written for a newer version still renders.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-form-renderer [schema]="schema" [(value)]="value" [headingLevel]="3" [showActions]="false" ariaLabel="Every field type" />
        </div>
        <app-code></app-code>
    `
})
export class SchemaDoc {
    value: FormRendererValue = {};

    schema: FormSchema = {
        version: 1,
        columns: 2,
        fields: [
            { key: 'name', type: 'text', label: 'Text', placeholder: 'Your name' },
            { key: 'email', type: 'email', label: 'Email' },
            { key: 'password', type: 'password', label: 'Password', props: { feedback: false, toggleMask: true } },
            { key: 'budget', type: 'number', label: 'Number', props: { mode: 'currency', currency: 'EUR' } },
            { key: 'plan', type: 'select', label: 'Select', options: ['Free', 'Team', 'Enterprise'] },
            { key: 'tags', type: 'multiselect', label: 'MultiSelect', options: ['Angular', 'Design', 'Forms'] },
            { key: 'size', type: 'radio', label: 'Radio', options: ['S', 'M', 'L'], default: 'M' },
            { key: 'terms', type: 'checkbox', label: 'Accept the terms' },
            { key: 'notify', type: 'toggle', label: 'Notifications', default: true },
            { key: 'birthday', type: 'date', label: 'Date' },
            { key: 'stay', type: 'daterange', label: 'Date range', props: { presets: true } },
            { key: 'alarm', type: 'time', label: 'Time' },
            { key: 'color', type: 'color', label: 'Color', default: '6466f1' },
            { key: 'score', type: 'rating', label: 'Rating', props: { stars: 5 } },
            { key: 'volume', type: 'slider', label: 'Slider', default: 40 },
            { key: 'code', type: 'otp', label: 'One-time code', props: { length: 4 } },
            { key: 'phone', type: 'phone', label: 'Phone', props: { defaultCountry: 'FR' } },
            { key: 'cv', type: 'file', label: 'File' },
            { key: 'bio', type: 'textarea', label: 'Textarea', colSpan: 2, props: { rows: 3 } }
        ]
    };
}
