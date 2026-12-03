import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SmartTextareaModule } from '@exhaustive-ui/core/smarttextarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'customization-doc',
    standalone: true,
    imports: [SmartTextareaModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>role</i> tells the model who writes, <i>context</i> gives it the facts it may use, such as opening hours or an order number, and <i>phrases</i> lists sentences to suggest as they are: a phrase whose beginning matches the typed text
                is suggested at once, without calling the adapter. <i>acceptKey</i> sets the key that accepts, <i>Tab</i>, <i>ArrowRight</i> or <i>Enter</i>, <i>maxWords</i> limits the length of a suggestion, <i>minTextLength</i> the text to type
                first, and <i>showKeyHint</i> shows the key after the suggestion.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-2">
            <label for="st-support" class="font-medium">Answer to the customer</label>
            <p-smart-textarea
                inputId="st-support"
                [(ngModel)]="answer"
                [adapter]="adapter"
                role="A support agent of an online bike shop, answering a customer"
                context="The shop is open Monday to Saturday, 9am to 7pm. Order 4521 shipped on December 1 with tracking number FR-88213."
                [phrases]="phrases"
                acceptKey="ArrowRight"
                [maxWords]="16"
                [rows]="5"
                fluid
            />
        </div>
        <app-code></app-code>
    `
})
export class CustomizationDoc {
    answer = '';

    phrases = ['Thank you for contacting us.', 'Your order shipped on December 1 with tracking number FR-88213.', 'We are open Monday to Saturday, from 9am to 7pm.', 'Kind regards, the support team'];

    adapter = fakeAIAssistAdapter({
        latency: 150,
        respond: ({ text }) => (/your order\s*$/i.test(text) ? ' shipped on December 1, it should arrive within three days.' : /(^|\s)we\s*$/i.test(text) ? ' are sorry for the delay.' : '')
    });
}
