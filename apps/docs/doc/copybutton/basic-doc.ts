import { Component } from '@angular/core';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [CopyButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                CopyButton copies its <i>value</i> to the clipboard when it is clicked. Its icon turns into a check and its text into "Copied" for a moment, and the result is announced to screen readers. It uses the Clipboard API in a secure context
                and an <i>execCommand</i> fallback elsewhere, so it also works on an intranet served over plain HTTP.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-center justify-center gap-4">
            <code class="px-3 py-2 rounded-border bg-surface-100 dark:bg-surface-800">npm install &#64;exhaustive-ui/core</code>
            <p-copy-button value="npm install @exhaustive-ui/core" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {}
