import { Component } from '@angular/core';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'required-doc',
    standalone: true,
    imports: [FormFieldModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A required field is read from the control: the <i>required</i> validator, the <i>required</i> state of a Signal Forms field, a <i>required</i> or <i>aria-required</i> attribute; the <i>required</i> input overrides it.
                <i>requiredIndicator</i> sets how the label shows it: <i>asterisk</i>, the default, hidden from screen readers since the control gets <i>aria-required</i>; <i>optional</i>, an "(optional)" text on the other fields, for forms where
                most fields are required; or <i>none</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-8">
            <div class="flex flex-col gap-5 w-full sm:w-80">
                <p-form-field label="First name">
                    <input pInputText required autocomplete="given-name" class="w-full" />
                </p-form-field>
                <p-form-field label="Company">
                    <input pInputText autocomplete="organization" class="w-full" />
                </p-form-field>
            </div>
            <div class="flex flex-col gap-5 w-full sm:w-80">
                <p-form-field label="Last name" requiredIndicator="optional">
                    <input pInputText required autocomplete="family-name" class="w-full" />
                </p-form-field>
                <p-form-field label="Job title" requiredIndicator="optional">
                    <input pInputText autocomplete="organization-title" class="w-full" />
                </p-form-field>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class RequiredDoc {}
