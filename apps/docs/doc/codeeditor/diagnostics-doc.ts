import { Component, signal } from '@angular/core';
import { CodeEditorDiagnostic, CodeEditorModule, CodeEditorProblem, CodeEditorValidatorContext } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'diagnostics-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>validator</i> checks the code after a pause in typing and returns its problems, at once or in a Promise: a rule of your own, a linter, or the parser of your server. The place of a problem is a <i>line</i> and a <i>column</i>, or
                offsets with <i>from</i> and <i>to</i>. When the code changes during a check, the signal is aborted and the late answer is dropped. <i>diagnostics</i> shows a list you already have, such as the errors of the last run.
            </p>
            <p><i>F8</i> and <i>Shift+F8</i> move to the next and the previous problem and read it to screen readers. <i>onDiagnosticsChange</i> gives all the problems, from every source.</p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(value)]="query" language="sql" [validator]="validate" (onDiagnosticsChange)="problems.set($event)" ariaLabel="Report query" />
            <p class="mt-3 mb-0">The report {{ errors() ? 'cannot run yet' : 'is ready to run' }}.</p>
        </div>
        <app-code></app-code>
    `
})
export class DiagnosticsDoc {
    query = signal(`SELECT *
FROM invoices
WHERE amount > 100;

DELETE FROM invoices;`);

    problems = signal<CodeEditorProblem[]>([]);

    errors() {
        return this.problems().some((problem) => problem.severity === 'error');
    }

    /** Stands for a call to the server: fetch('/api/check', { method: 'POST', body: code, signal }). */
    validate = async (code: string, { signal }: CodeEditorValidatorContext): Promise<CodeEditorDiagnostic[]> => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        if (signal.aborted) {
            return [];
        }
        const problems: CodeEditorDiagnostic[] = [];
        for (const match of code.matchAll(/\b(delete|update|drop|insert)\b/gi)) {
            problems.push({ from: match.index, to: match.index + match[0].length, message: 'A report can only read the data', source: 'reports' });
        }
        for (const match of code.matchAll(/select\s+(\*)/gi)) {
            const from = match.index + match[0].length - 1;
            problems.push({ from, to: from + 1, severity: 'warning', message: 'Name the columns: the report breaks when the table changes', source: 'reports' });
        }
        return problems;
    };
}
