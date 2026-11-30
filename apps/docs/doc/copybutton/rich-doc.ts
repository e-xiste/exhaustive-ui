import { Component } from '@angular/core';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'rich-doc',
    standalone: true,
    imports: [CopyButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>html</i> writes an HTML version next to the text, a string or a function like <i>value</i>. Pasted into a word processor or a mail, the content keeps its formatting, links and tables; a plain text editor receives the <i>value</i>.
                Without <i>ClipboardItem</i>, the fallback sets both formats in the copy event.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <table class="text-left border-collapse">
                <thead>
                    <tr>
                        <th class="px-3 py-1 border-b border-surface">Release</th>
                        <th class="px-3 py-1 border-b border-surface">Angular</th>
                    </tr>
                </thead>
                <tbody>
                    @for (row of releases; track row.version) {
                        <tr>
                            <td class="px-3 py-1">{{ row.version }}</td>
                            <td class="px-3 py-1">{{ row.angular }}</td>
                        </tr>
                    }
                </tbody>
            </table>
            <p-copy-button [value]="text" [html]="html" [labels]="{ copy: 'Copy the table' }" variant="outlined" />
        </div>
        <app-code></app-code>
    `
})
export class RichDoc {
    releases = [
        { version: '22.10', angular: '22.x' },
        { version: '21.x', angular: '21.x' }
    ];

    text = this.releases.map((row) => `${row.version}\t${row.angular}`).join('\n');

    html = `<table><tr><th>Release</th><th>Angular</th></tr>${this.releases.map((row) => `<tr><td>${row.version}</td><td>${row.angular}</td></tr>`).join('')}</table>`;
}
