import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormRendererModule, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'customfields-doc',
    standalone: true,
    imports: [FormRendererModule, ReactiveFormsModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A <i>pFormRendererField</i> template renders the fields of a type of your own, or replaces a built-in type. It receives the <i>field</i> as its implicit value and the <i>control</i>, a FormControl, along with the <i>id</i> to give to
                the control so the label and the error summary point to it, and its <i>invalid</i>, <i>disabled</i>, <i>readonly</i> and <i>required</i> states. The template is rendered inside the FormField of the field, which keeps showing its
                label, hint and errors. Options from an async source come from <i>loaders</i>, by the name in <i>options.loader</i>; with <i>dependsOn</i> they reload when another field changes.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-form-renderer [schema]="schema" [loaders]="loaders" [headingLevel]="3" ariaLabel="Shipping">
                <ng-template pFormRendererField="signature" let-field let-control="control" let-id="id" let-invalid="invalid">
                    <input pInputText [id]="id" [formControl]="control" [invalid]="invalid" class="w-full font-serif italic text-xl" autocomplete="name" />
                </ng-template>
            </p-form-renderer>
        </div>
        <app-code></app-code>
    `
})
export class CustomFieldsDoc {
    schema: FormSchema = {
        version: 1,
        columns: 2,
        fields: [
            { key: 'country', type: 'select', label: 'Country', options: ['France', 'Germany', 'Italy'], required: true },
            { key: 'city', type: 'select', label: 'City', options: { loader: 'cities', dependsOn: ['country'] }, required: true },
            { key: 'signature', type: 'signature', label: 'Signature', hint: 'Type your full name.', required: true, colSpan: 2 }
        ],
        submitLabel: 'Sign'
    };

    loaders = {
        cities: ({ depends }: { depends: Record<string, any> }) =>
            new Promise<string[]>((resolve) => setTimeout(() => resolve(({ France: ['Lyon', 'Paris'], Germany: ['Berlin', 'Hamburg'], Italy: ['Milan', 'Rome'] } as Record<string, string[]>)[depends['country']] ?? []), 300))
    };
}
