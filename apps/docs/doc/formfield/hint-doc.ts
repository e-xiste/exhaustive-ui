import { Component } from '@angular/core';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { PasswordModule } from '@exhaustive-ui/core/password';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'hint-doc',
    standalone: true,
    imports: [FormFieldModule, InputTextModule, PasswordModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>hint</i> input is a text. For markup, such as a link or emphasis, use a <i>#hint</i> template, or put the <i>pFormFieldHint</i> directive on elements of your own: each one gets an id and joins the <i>aria-describedby</i> of the
                control, after the hint.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <p-form-field label="Website" class="w-full sm:w-80">
                <input pInputText type="url" placeholder="https://" class="w-full" />
                <ng-template #hint>Shown on your <strong>public</strong> profile.</ng-template>
            </p-form-field>
            <p-form-field label="Password" class="w-full sm:w-80">
                <p-password [feedback]="false" [toggleMask]="true" fluid />
                <ul pFormFieldHint class="list-disc ps-5 m-0">
                    <li>At least 12 characters</li>
                    <li>Not a password you use elsewhere</li>
                </ul>
            </p-form-field>
        </div>
        <app-code></app-code>
    `
})
export class HintDoc {}
