import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'adapter-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                SmartPasteButton sends no request of its own: an adapter connects it to the model of your choice, through an endpoint of your application that holds the API key. Never put the key in the browser. The request has the
                <i>smart-paste</i> task, the pasted <i>text</i>, <i>instructions</i> that ask for a JSON object, and a <i>context</i> with the described <i>fields</i> and the date of <i>today</i>, to read relative dates such as "next Monday".
            </p>
            <p>
                The answer is an object of values by field name, or its JSON text, even inside a Markdown code block or streamed in chunks. Give the adapter to the button with <i>adapter</i>, or to all the components with <i>provideAIAssist</i>; the
                same endpoint serves InlineAIAssist and SmartTextarea. The <i>AbortSignal</i> of the request cancels it when the user presses <b>Stop</b>.
            </p>
        </app-docsectiontext>
        <app-code [code]="client" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
        <app-docsectiontext>
            <p>The request sent for the form of the <a href="#fields">Fields</a> section looks like this:</p>
        </app-docsectiontext>
        <app-code [code]="request" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class AdapterDoc {
    client: Code = {
        typescript: `import { provideAIAssist } from '@exhaustive-ui/core/aiassist';

provideAIAssist(async ({ task, text, instructions, context, signal }) => {
    const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, text, instructions, context }),
        signal
    });
    if (!response.ok) {
        throw new Error(\`The server answered \${response.status}\`);
    }
    return response.text(); // '{"customer": "Globex Corporation", "quantity": 12}'
});`
    };

    request: Code = {
        data: `{
    "task": "smart-paste",
    "text": "Hello, this is Bernardo from Globex Corporation, sent on 2026-11-30. Could you send us 12 units...",
    "instructions": "Extract the values of the fields described below from the text... Answer with a JSON object only...",
    "context": {
        "today": "2026-12-03",
        "fields": [
            { "name": "customer", "label": "Customer", "type": "string", "description": "The company that places the order" },
            { "name": "country", "label": "Delivery country", "type": "string", "options": [{ "label": "France", "value": "FR" }, { "label": "Germany", "value": "DE" }] },
            { "name": "quantity", "label": "Quantity", "type": "number" },
            { "name": "delivery", "label": "Delivery date", "type": "date", "description": "The date the customer wants the order delivered, not the date of the message" }
        ]
    }
}`
    };
}
