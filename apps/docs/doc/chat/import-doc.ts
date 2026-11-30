import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                Chat has no dependency and does not call any API: it renders the <i>messages</i> you give it and emits <i>send</i>, <i>stop</i> and the actions of the messages, so it works with any model or backend. The answers are rendered with the
                <a routerLink="/markdown" class="doc-link">Markdown</a> component and the older messages are loaded with the <a routerLink="/infinitescroll" class="doc-link">InfiniteScroll</a> directive, both part of ExhaustiveUI.
            </p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { Chat } from '@exhaustive-ui/core/chat';`
    };
}
