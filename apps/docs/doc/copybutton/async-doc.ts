import { Component } from '@angular/core';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'async-doc',
    standalone: true,
    imports: [CopyButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>value</i> also takes a function, called on each click, that returns the text or a promise of it, for a text that is costly to build or comes from the server, such as a share link or a one-time token. While the promise is pending,
                the promise itself is given to the clipboard inside a <i>ClipboardItem</i>: Safari only accepts a write that starts during the click. A rejected promise emits <i>copyError</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-copy-button [value]="createShareLink" [labels]="{ copy: 'Copy a share link' }" severity="primary" (copied)="lastLink = $event.text" />
            @if (lastLink) {
                <span class="text-sm text-muted-color">Copied: {{ lastLink }}</span>
            }
        </div>
        <app-code></app-code>
    `
})
export class AsyncDoc {
    lastLink = '';

    createShareLink = () => new Promise<string>((resolve) => setTimeout(() => resolve('https://exhaustive-ui.com/s/' + Math.random().toString(36).slice(2, 10)), 400));
}
