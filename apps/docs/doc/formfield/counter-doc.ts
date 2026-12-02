import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'counter-doc',
    standalone: true,
    imports: [FormsModule, FormFieldModule, TextareaModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>counter</i> shows the number of characters under a text field, against its <i>maxlength</i> or the <i>maxLength</i> of a Signal Forms field. The visible counter is hidden from screen readers: the field is described by "Up to 160
                characters", and the characters remaining are announced once the user pauses typing, not on every key.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-form-field label="Bio" hint="Shown under your name." [counter]="true" class="w-full sm:w-96">
                <textarea pTextarea rows="4" maxlength="160" [(ngModel)]="bio" class="w-full"></textarea>
            </p-form-field>
        </div>
        <app-code></app-code>
    `
})
export class CounterDoc {
    bio = 'Frontend developer, accessibility nerd.';
}
