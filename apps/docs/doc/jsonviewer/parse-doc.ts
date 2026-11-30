import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonViewerModule, JsonViewerParseError } from '@exhaustive-ui/core/jsonviewer';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'parse-doc',
    standalone: true,
    imports: [JsonViewerModule, FormsModule, TextareaModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>parse</i>, a string <i>value</i> is read as a JSON text, such as the body of an HTTP response or a field of a form. When it is not valid, the tree is replaced by an error with the message of the browser, the line and the
                column, and the line itself with the faulty character marked; <i>onParseError</i> gives the same details, and the <i>error</i> template replaces the message. An empty text shows the empty message. Remove the comma after
                <i>"draft"</i> below to fix it.
            </p>
        </app-docsectiontext>
        <div class="card grid gap-4 md:grid-cols-2">
            <div class="flex flex-col gap-2">
                <label for="json-text" class="font-medium">JSON text</label>
                <textarea id="json-text" pTextarea rows="12" class="font-mono text-sm" spellcheck="false" [(ngModel)]="text" (ngModelChange)="error.set(null)" [attr.aria-describedby]="error() ? 'json-text-status' : null"></textarea>
                <span id="json-text-status" class="text-sm text-muted-color">{{ error() ? 'Invalid JSON at line ' + error()!.line : 'Valid JSON' }}</span>
            </div>
            <p-json-viewer [value]="text" parse [expandDepth]="2" ariaLabel="Parsed JSON" (onParseError)="error.set($event)" />
        </div>
        <app-code></app-code>
    `
})
export class ParseDoc {
    text = '{\n  "title": "Release notes",\n  "tags": ["angular", "draft",],\n  "published": false\n}';

    error = signal<JsonViewerParseError | null>(null);
}
