import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'size-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The editor takes the width of its container and grows with the code. <i>minHeight</i> and <i>maxHeight</i> bound the area of the code, which scrolls beyond; <i>height</i> sets the height of the whole component. The long lines scroll
                sideways, or wrap with <i>[(wrap)]</i>, which the toolbar toggles.
            </p>
            <p>
                <i>size</i> is <i>small</i> or <i>large</i>, <i>variant</i> is <i>filled</i> or <i>outlined</i>, and <i>lineNumbers</i>, <i>foldable</i>, <i>highlightActiveLine</i>, <i>showToolbar</i>, <i>showStatusBar</i> and
                <i>showProblems</i> turn off what a short field does not need.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-code-editor [(value)]="prompt" language="markdown" [(wrap)]="wrap" maxHeight="10rem" ariaLabel="System prompt" />
            <p-code-editor
                [(value)]="expression"
                language="javascript"
                size="small"
                variant="filled"
                [showToolbar]="false"
                [showStatusBar]="false"
                [lineNumbers]="false"
                [foldable]="false"
                [highlightActiveLine]="false"
                minHeight="0"
                ariaLabel="Formula"
            />
            <p-code-editor [(value)]="expression" language="javascript" size="large" [toolbar]="['copy']" minHeight="0" ariaLabel="Large formula" />
        </div>
        <app-code></app-code>
    `
})
export class SizeDoc {
    wrap = signal(true);

    prompt = signal(`# Role

You are the assistant of the support team. Answer the questions of the customers about their orders, in their language, in three sentences at most.

# Rules

- Never promise a delivery date: give the date of the carrier.
- When the customer asks for a refund, collect the order number and the reason, then hand over to a person of the team.
- If you do not know, say so.`);

    expression = signal('order.total * (1 + order.taxRate)');
}
