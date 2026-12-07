import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'functions-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The diff is exported as plain functions, without Angular, to compare texts in a service, a test or on the server. They are tree-shakable: importing them does not bring the component. <i>computeDiff</i> returns the lines, the hunks and
                the counts; <i>mergeDiff</i> builds the text that results from accepting some hunks; <i>diffArrays</i> gives the shortest edit script between any two arrays; <i>diffInline</i> compares two lines by word or character; and
                <i>formatJsonForDiff</i> normalizes a JSON text. The component exposes the same result through its <i>diff</i>, <i>stats</i>, <i>hunks</i> and <i>result</i> signals.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class FunctionsDoc {
    code: Code = {
        typescript: `import { computeDiff, diffArrays, mergeDiff } from '@exhaustive-ui/core/diffviewer';

const diff = computeDiff(saved, edited, { ignoreWhitespace: true });
console.log(diff.stats); // { added: 4, removed: 2, changes: 3 }

for (const hunk of diff.hunks) {
    console.log(\`@@ -\${hunk.oldStart},\${hunk.oldLines} +\${hunk.newStart},\${hunk.newLines} @@\`);
}

// keep the first change only
const merged = mergeDiff(diff, (hunk) => hunk.index === 0);

// shortest edit script between two arrays of ids
diffArrays([1, 2, 3, 4], [1, 3, 4, 5]);
// [{ type: 'equal', count: 1 }, { type: 'removed', count: 1 }, { type: 'equal', count: 2 }, { type: 'added', count: 1 }]`
    };
}
