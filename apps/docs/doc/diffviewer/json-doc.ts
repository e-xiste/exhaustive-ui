import { Component } from '@angular/core';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'json-doc',
    standalone: true,
    imports: [DiffViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>json</i>, both texts are parsed, their object keys sorted and printed with an indentation of two spaces before the comparison, so a different key order or formatting is not reported and only content changes show. When one of
                the texts is not valid JSON, both are compared as they are. The <i>formatJsonForDiff</i> function does the same normalization for your own use.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-diff-viewer [oldValue]="before" [newValue]="after" json oldTitle="Saved settings" newTitle="New settings" />
        </div>
        <app-code></app-code>
    `
})
export class JsonDoc {
    before = '{"theme":"light","notifications":{"email":true,"push":false},"language":"en","pageSize":20}';

    after = `{
  "language": "en",
  "notifications": { "push": true, "email": true, "digest": "weekly" },
  "pageSize": 50,
  "theme": "light"
}`;
}
