import { Component, signal } from '@angular/core';
import { FormBuilderModule, FormBuilderPaletteItem } from '@exhaustive-ui/core/formbuilder';
import { FormRendererValidatorFn, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'customization-doc',
    standalone: true,
    imports: [FormBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>types</i> limits the palette to the allowed field types, in their order. <i>palette</i> replaces it with your own items: a <i>type</i>, a <i>label</i> and <i>defaults</i> merged into the new field, so a preset such as a country
                list or a consent checkbox is one click away. <i>validatorNames</i> lists the custom validators the properties panel offers, and <i>validators</i> and <i>loaders</i> give their functions to the previews. <i>showPreview</i> and
                <i>showJson</i> hide the views of the toolbar, <i>breakpoint</i> sets the width under which the panels become tabs, and every text is replaced or translated with <i>labels</i> or the <i>formBuilder</i> key of the locale texts, the
                names of the field types included: <i>provideExhaustive({{ '{' }} translation: {{ '{' }} formBuilder: {{ '{' }} palette: 'Champs', types: {{ '{' }} text: 'Texte' {{ '}' }} {{ '}' }} {{ '}' }} {{ '}' }})</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-form-builder [(schema)]="schema" [palette]="palette" [validatorNames]="['even']" [validators]="validators" [showJson]="false" ariaLabel="Survey builder" />
        </div>
        <app-code></app-code>
    `
})
export class CustomizationDoc {
    schema = signal<FormSchema>({ version: 1, fields: [{ key: 'satisfaction', type: 'rating', label: 'How satisfied are you?', props: { stars: 5 } }] });

    palette: FormBuilderPaletteItem[] = [
        { type: 'text', label: 'Short answer' },
        { type: 'textarea', label: 'Long answer' },
        { type: 'radio', label: 'Single choice' },
        { type: 'multiselect', label: 'Multiple choice' },
        { type: 'rating', label: 'Rating', defaults: { props: { stars: 5 } } },
        { type: 'select', label: 'Country', defaults: { key: 'country', label: 'Country', options: ['France', 'Germany', 'Italy', 'Spain'] } },
        { type: 'checkbox', label: 'Consent', defaults: { key: 'consent', label: 'I agree to be contacted', required: true } }
    ];

    validators: Record<string, FormRendererValidatorFn> = {
        even: (value) => (value == null || value % 2 === 0 ? null : 'Enter an even number.')
    };
}
