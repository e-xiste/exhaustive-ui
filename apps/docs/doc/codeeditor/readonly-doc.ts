import { Component } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'readonly-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>readonly</i>, the code can be selected, searched, folded and copied but not changed; the controls that change it are hidden, and Tab moves to the next control. With <i>disabled</i>, the editor cannot receive the focus either.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-code-editor [value]="code" readonly language="html" ariaLabel="Snippet to copy" />
            <p-code-editor [value]="code" disabled language="html" ariaLabel="Disabled snippet" />
        </div>
        <app-code></app-code>
    `
})
export class ReadonlyDoc {
    code = '<script src="https://cdn.example.com/widget.js" defer></script>\n<div data-widget="booking" data-lang="en"></div>';
}
