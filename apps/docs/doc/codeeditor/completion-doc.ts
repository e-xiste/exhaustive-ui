import { Component, signal } from '@angular/core';
import { CodeEditorCompletionContext, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

const FIELDS: Record<string, string[]> = {
    customer: ['firstName', 'lastName', 'email', 'country'],
    order: ['number', 'total', 'currency', 'createdAt']
};

@Component({
    selector: 'completion-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>completions</i> adds entries to those of the language: a list, or a function called while the user types and with <i>Ctrl+Space</i>. The function receives the text before the caret, the word being typed, and an
                <i>AbortSignal</i> to pass to <i>fetch</i>; it can return a Promise. An entry has a <i>label</i>, and optionally a <i>detail</i> shown at its end, a longer <i>info</i>, and the text to <i>insert</i>.
            </p>
            <p>Type <i>cus</i> or <i>order.</i> in this expression.</p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(value)]="code" language="javascript" [completions]="completions" ariaLabel="Discount rule" minHeight="8rem" />
        </div>
        <app-code></app-code>
    `
})
export class CompletionDoc {
    code = signal('// A discount for the large orders\nif (order.total > 500) {\n  applyDiscount(10);\n}\n');

    completions = async ({ before }: CodeEditorCompletionContext) => {
        // here from memory; a real function can call a server with the signal of the context
        const [, object] = /(\w+)\.\w*$/.exec(before) ?? [];
        if (object) {
            return (FIELDS[object] ?? []).map((label) => ({ label, detail: object, type: 'property' as const }));
        }
        return [
            ...Object.keys(FIELDS).map((label) => ({ label, detail: 'object', info: `The ${label} of the rule` })),
            { label: 'applyDiscount', detail: 'percent', insert: 'applyDiscount(10)', info: 'Lowers the total of the order by a percentage.' }
        ];
    };
}
