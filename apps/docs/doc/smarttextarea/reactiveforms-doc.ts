import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { MessageModule } from '@exhaustive-ui/core/message';
import { SmartTextareaModule } from '@exhaustive-ui/core/smarttextarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'reactiveforms-doc',
    standalone: true,
    imports: [SmartTextareaModule, ReactiveFormsModule, MessageModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>SmartTextarea can also be used with reactive forms, bound with <i>formControlName</i>. An accepted suggestion updates the value of the control like typed text.</p>
        </app-docsectiontext>
        <div class="card">
            <form [formGroup]="review" class="flex flex-col gap-2">
                <label for="st-review" class="font-medium">Review</label>
                <p-smart-textarea inputId="st-review" formControlName="text" [adapter]="adapter" [invalid]="review.controls.text.invalid && review.controls.text.touched" [rows]="4" fluid />
                @if (review.controls.text.invalid && review.controls.text.touched) {
                    <p-message severity="error" size="small" variant="simple">Write at least 20 characters.</p-message>
                }
            </form>
        </div>
        <app-code></app-code>
    `
})
export class ReactiveFormsDoc {
    review = new FormGroup({
        text: new FormControl('', [Validators.required, Validators.minLength(20)])
    });

    adapter = fakeAIAssistAdapter({
        latency: 150,
        respond: ({ text }) => (/the bike\s*$/i.test(text) ? ' arrived quickly and well packed.' : /i would\s*$/i.test(text) ? ' recommend this shop to my friends.' : '')
    });
}
